import { Scene } from "phaser";

export class Preloader extends Scene {
  currentTrack!:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  ship!: Phaser.GameObjects.Sprite;
  background!: Phaser.GameObjects.TileSprite;
  camera!: Phaser.Cameras.Scene2D.Camera;

  constructor() {
    super("Preloader");
  }

  init() {
    //  A simple progress bar. This is the outline of the bar.
    const progress = this.add
      .rectangle(512, 384, 468, 32)
      .setPosition(window.innerWidth / 2, window.innerHeight / 2)
      .setStrokeStyle(1, 0xffffff);

    //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
    const bar = this.add
      .rectangle(512, 384, 4, 28, 0xffffff)
      .setPosition(window.innerWidth / 2 - 230, window.innerHeight / 2);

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
    var newFont = new FontFace(
      "custom-font",
      "url(" + `font/IMFellDoublePica-Regular.ttf` + ")"
    );
    newFont
      .load()
      .then(function (loaded_face) {
        document.fonts.add(loaded_face);
      })
      .catch(function (error) {
        console.log(error);
      });
    this.load.spritesheet("ship", "assets/images/ships/ship.png", {
      frameWidth: 160,
      frameHeight: 157,
    });
  }

  create() {
    // Creating a tile sprite for the background that covers the entire world
    this.background = this.add
      .tileSprite(0, 0, window.innerWidth, window.innerHeight, "ocean")
      .setOrigin(0)
      .setScrollFactor(0);
    this.background.setDepth(-3);

    // Display the Logo at the top of the screen
    this.add
      .image(0, 0, "logo")
      .setScale(0.8)
      .setScrollFactor(0)
      .setOrigin(-0.5, -0.2)
      .setDepth(1);

    this.anims.create({
      key: "ship-right",
      frames: this.anims.generateFrameNumbers("ship", { start: 0, end: 7 }),
      delay: 0,
      frameRate: 7,
      repeat: -1,
      yoyo: true,
    });

    this.ship = this.add
      .sprite(window.innerWidth / 2, window.innerHeight / 3, "ship")
      .setDepth(2);
    this.anims.play("ship-right", this.ship);

    this.camera = this.cameras.main;
    this.camera.setBounds(0, 0, Infinity, window.innerHeight);

    // making the camera follow the ship
    this.camera.startFollow(this.ship);

    const startText = this.add
      .text(0, 0, "Press any key to start", {
        fontSize: "40px",
        fontFamily: '"custom-font"',
      })
      .setOrigin(-2, -8)
      .setScrollFactor(0);

    this.tweens.add({
      targets: startText,
      alpha: { start: 1, to: 0 },
      duration: 500,
      ease: "Linear",
      repeat: -1,
      yoyo: true,
    });

    this.add
      .text(
        0,
        0,
        "-Use arrow keys to move \n\n-Mouse click to shoot \n\n-Mouse scroll to zoom in and out\n\n-'M' to toggle music",
        { fontSize: "18px", fontFamily: '"custom-font"' }
      )
      .setOrigin(-3, -3)
      .setScrollFactor(0);
    this.input.keyboard!.on("keydown", () => {
      this.startGame();
    });

  }


  startGame() {
    this.scene.start("MainGame");
  }
  
  update() {
    this.ship.x += 2;
    this.background.tilePositionX = this.camera.scrollX * 0.5;
  }
}
