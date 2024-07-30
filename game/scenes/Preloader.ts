import { Scene } from "phaser";
import { EventBus } from "../EventBus";
import { GameEventType } from "../constant";

export class Preloader extends Scene {
  ship!: Phaser.GameObjects.Sprite;
  background!: Phaser.GameObjects.TileSprite;
  camera!: Phaser.Cameras.Scene2D.Camera;

  constructor() {
    super("Preloader");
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
    });
  }

  preload() {
    this.load.image("ocean", "assets/images/ocean.png");
    this.load.image("logo", "assets/images/logo-transparent.png");
    var newFont = new FontFace("custom-font", "url(" + `font/IMFellDoublePica-Regular.ttf` + ")");
    newFont
      .load()
      .then(function (loaded_face) {
        document.fonts.add(loaded_face);
      })
      .catch(function (error) {
        console.log(error);
      });
    // this.load.spritesheet("ship", "assets/images/ships/ship.png", {
    //   frameWidth: 160,
    //   frameHeight: 157,
    // });

    this.load.atlas(
      "big-boat-ship",
      "assets/images/ships/big-boat-ship.png",
      "assets/images/ships/big-boat-ship.json"
    );
  }

  create() {
    const canvasWidth = this.sys.game.canvas.width;
    const canvasHeight = this.sys.game.canvas.height;
    // Creating a tile sprite for the background that covers the entire world
    this.background = this.add.tileSprite(0, 0, canvasWidth, canvasHeight, "ocean").setOrigin(0).setScrollFactor(0);
    this.background.setDepth(0);

    // Display the Logo at the top of the screen
    this.add
      .image(0, 0, "logo")
      .setScale(0.8)
      .setScrollFactor(0)
      .setPosition(canvasWidth / 2, canvasHeight / 5)
      .setOrigin(0.5, 0.5)
      .setDepth(1);

    // this.anims.create({
    //   key: "ship-right",
    //   frames: this.anims.generateFrameNumbers("ship", { start: 0, end: 7 }),
    //   delay: 0,
    //   frameRate: 7,
    //   repeat: -1,
    //   yoyo: true,
    // });

    this.anims.create({
      key: "ship-sailing-infinite",
      frames: this.anims.generateFrameNames("big-boat-ship", {
        start: 0,
        end: 7,
        prefix: "big-boat-sailing-anim-f",
        suffix: ".png",
      }),
      delay: 0,
      frameRate: 5,
      repeat: -1,
      yoyo: true,
    });

    this.ship = this.add.sprite(canvasWidth / 2, canvasHeight / 2.5, "big-boat-ship").setFlipX(true).setDepth(2);
    this.anims.play("ship-right", this.ship);

    this.camera = this.cameras.main;
    this.camera.setBounds(0, 0, Infinity, canvasHeight);

    // making the camera follow the ship
    this.camera.startFollow(this.ship);

    const startText = this.add
      .text(0, 0, "Login to start playing... ", {
        fontSize: "40px",
        fontFamily: '"custom-font"',
      })
      .setPosition(canvasWidth / 2, canvasHeight / 1.5)
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0);

    this.tweens.add({
      targets: startText,
      alpha: { start: 1, to: 0 },
      duration: 500,
      ease: "Linear",
      repeat: -1,
      yoyo: true,
    });
    this.startGame()
    // EventBus.on(GameEventType.LoadMainGame, () => this.startGame());
  }

  startGame() {
    this.scene.start("MainGame");
  }

  update() {
    this.ship.x += 2;

    // Sine wave parameters
    const amplitude = 3; // Adjust the height of the wave
    const frequency = 0.001; // Adjust the speed of the wave
    const phase = 0; // Adjust the starting point of the wave

    // Calculate sine wave value
    const yOffset = amplitude * Math.sin(this.time.now * frequency + phase) * 0.1;

    // Apply to ship's y position
    this.ship.y += yOffset;
    this.background.tilePositionX = this.camera.scrollX * 0.5;
  }
}
