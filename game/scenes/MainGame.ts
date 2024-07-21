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
import { getLocalCoordinate, getWorldCoordinate } from "../utils/math";

export class MainGame extends Phaser.Scene {
  size = WORLD_SIZE / (SCALING_FACTOR || 1);
  map!: Phaser.GameObjects.TileSprite;

  birds!: Birds;
  clouds!: Clouds;
  waves!: Waves;
  cameraDolly!: Phaser.Geom.Point;
  currentTrack!:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  sail!: Sail;
  pathfinding!: PathFinding;
  shipsGroup!: Phaser.GameObjects.Group
  islandsGroup!: Phaser.GameObjects.Group;

  isColliding = false

  constructor() {
    super("MainGame");
  }

  init ()
  {

    const canvasWidth = this.sys.game.canvas.width
    const canvasHeight = this.sys.game.canvas.height
    //  A simple progress bar. This is the outline of the bar.
    const progress = this.add
      .rectangle(512, 384, 468, 32)
      .setPosition(canvasWidth / 2, canvasHeight / 2)
      .setStrokeStyle(1, 0xffffff);

    //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
    const bar = this.add
      .rectangle(512, 384, 4, 28, 0xffffff)
      .setPosition(canvasWidth / 2 - 230, canvasHeight / 2);

    //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
    this.load.on("progress", (progress: number) => {
      //  Update the progress bar (our bar is 464px wide, so 100% = 464px)
      bar.width = 4 + 460 * progress;
    });

    this.load.on("complete", () => {
      progress.destroy();
      bar.destroy();
      
      this.cameras.main.fadeIn(100);
      const fxCamera = this.cameras.main.postFX.addPixelate(40);
      this.add.tween({
        targets: fxCamera,
        duration: 700,
        amount: -1,
      });
    });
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
    this.load.audio("background-music", `assets/audio/background.m4a`);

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

    //Explosion
    this.load.image('explosion', 'assets/images/explosions/explosion.png');
  }

  create() {
    this.shipsGroup = this.add.group()
    this.islandsGroup = this.add.group()
    this.createSceneElements();
    EventBus.on(GameEventType.ToggleInteraction, (value: boolean) => this.toggleInteraction(value));
    EventBus.on(GameEventType.ConfirmCombat, () => this.createPixelateTransitionEffect());
    EventBus.on(GameEventType.SetCameraPosition, (worldX: number, worldY: number) => this.setCamerPosition(worldX, worldY));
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
    // createFullScreenMode(this);
    // createAudio(this);

    //add collision
    this.physics.add.collider(this.shipsGroup, this.islandsGroup, this.handleShipToIslandCollision)
    this.physics.add.collider(this.shipsGroup, this.shipsGroup, (Object1, Object2) => this.handleShipToShipCollision(Object1, Object2))

    // Force game resize event to fix clicking on Safari mobile devices
    this.scale.resize(this.scale.gameSize.width, this.scale.gameSize.height);
  }

  handleShipToIslandCollision(ship: any, island: any) {
    /**
     * move the ship local coordinate by 2 unit so that it get out of the island position
     */
    (ship as Ship).x -= 1;
    (ship as Ship).y -= 1;
  }

  handleShipToShipCollision(ship1: any, ship2: any) {
    // console.log(ship1.id, ship2.id);
    
    if( ship1.id === ship2.id) return;
    if(!this.isColliding){
      // console.log("Ship 1 Id", ship1.id, "Ship 2 Id :", ship2.id);
      this.isColliding = true;
      //Play collision effect
      this.createExplosionEffect((ship1.x + ship2.x) * 0.5, (ship1.y + ship2.y) * 0.5);
      (ship1 as Ship).pauseSailing();
      (ship2 as Ship).pauseSailing();
      EventBus.emit(GameEventType.CallToCombat, ship1.id, ship2.id)
    }
  }


  createShip(id: string, x: number, y: number, width: number, height: number, type: string) {
    let ship = this.shipsGroup.children.get('id', id as any) as Ship

    if(!ship) ship = this.add
      .ship(x, y, type, id)
      // .setOrigin(-0.5)
      .setSize(width / SCALING_FACTOR, height / SCALING_FACTOR)
      .setDisplaySize(width / SCALING_FACTOR, height / SCALING_FACTOR)
      .setOffset(7, 38)
      // .setDrag(100)
      .setName("ship")
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", (pointer: any) => {
        if (pointer.leftButtonDown()) console.log("Clicked Roseter Id:", id);
      });;
    return ship;
  }

  createIsland(
    x: number,
    y: number,
    width: number,
    height: number,
    onClick: () => void
  ) {
    const island = this.add
      .island(x, y, "island")
      .setSize(width / SCALING_FACTOR, height / SCALING_FACTOR)
      .setDisplaySize(width / SCALING_FACTOR, height / SCALING_FACTOR)
      .setName("island")
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", (pointer: any) => {
        if (pointer.leftButtonDown()) onClick();
      });

    this.pathfinding.addRect(x, y, width / SCALING_FACTOR, height / SCALING_FACTOR);
    return island;
  }

  getSpriteWorldPosition(object : 'ship' | 'island', id: string){
    if(object === 'ship'){
    const ship = this.shipsGroup.children.get('id', id as any) as Ship
      if(ship) return getWorldCoordinate(ship.x, ship.y)
    }
    else if(object === 'island'){
      const island = this.islandsGroup.children.get('id', id as any) as Island
        if(island) return getWorldCoordinate(island.x, island.y)
      }
    throw Error(`No data found for ${object}: ${id}`)
  }

  createPixelateTransitionEffect(){
     // FX
        const pixelated = this.cameras.main.postFX.addPixelate(-1);
        this.add.tween({
          targets: pixelated,
          duration: 700,
          amount: 40,
          onComplete: () => {
              this.cameras.main.fadeOut(100);
            //can start other battle scene
          }
      })
  }

  createExplosionEffect(x: number ,y: number){
    this.add.particles(x, y, 'explosion', {
      alpha: { start: 1, end: 0, ease: 'Cubic.easeIn' },
      blendMode: Phaser.BlendModes.SCREEN,
      frequency: 1000000,
      lifespan: 500,
      radial: false,
      scale: { start: 1, end: 5, ease: 'Cubic.easeOut' }
  }).emitParticleAt();
  }

  toggleInteraction(value: boolean){
    if(value){
      this.islandsGroup.getChildren().forEach(obj => obj.setInteractive())
      this.shipsGroup.getChildren().forEach(obj => obj.setInteractive())
      // this.map.setInteractive()
    }
    else{
      this.islandsGroup.getChildren().forEach(obj => obj.disableInteractive())
      this.shipsGroup.getChildren().forEach(obj => obj.disableInteractive())
      // this.map.disableInteractive()
    }
  }

  setCamerPosition(worldX: number, worldY: number){
    const {x, y} = getLocalCoordinate(worldX, worldY)
    this.cameras.main.startFollow(this.cameraDolly);
    this.tweens.add({
      targets: this.cameraDolly,
      x: x, 
      y: y, 
      duration: 1000, 
      ease: 'Sine.easeInOut',
    });
    this.cameras.main.setZoom(3)
  }

  update(_t: number, _dt: number) {
    this.shipsGroup.children.iterate((ship: any) => ship.update())

    //CLOUDS FLY
    this.clouds.update();

    //BIRDS FlY
    this.birds.update();

    //Lazy Rendering of path
    this.pathfinding.lazyInitialization();

    //move camera dolly in round pixels
    // this.cameraDolly.x = Math.floor(this.ships[0].x);
    // this.cameraDolly.y = Math.floor(this.ships[0].y);
  }
}
