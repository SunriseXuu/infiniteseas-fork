import { Scene } from "phaser";

export class Preloader extends Scene {
  currentTrack!:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;

  constructor() {
    super("Preloader");
  }

  init() {
    //  A simple progress bar. This is the outline of the bar.
    const progress = this.add
      .rectangle(512, 384, 468, 32).setPosition(window.innerWidth/2, window.innerHeight/2)
      .setStrokeStyle(1, 0xffffff);

    //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
    const bar = this.add
      .rectangle(512, 384, 4, 28, 0xffffff).setPosition(window.innerWidth/2 - 230, window.innerHeight/2)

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
    this.load.audio("backgroundmusic", `assets/music/background.mp3`);
    this.load.image(
      "music_off",
      `assets/images/mute.png`
    );
    this.load.image(
      "music_on",
      `assets/images/unmute.png`
    );
  }

  create() {
    
    // Creating a tile sprite for the background that covers the entire world
    const background = this.add
      .tileSprite(0, 0, window.innerWidth, window.innerHeight, "ocean")
      .setOrigin(0);
    background.setDepth(-3);

    // Display the Logo at the top of the screen
    this.add
      .image(0, 0, "logo")
      .setScale(0.8)
      .setOrigin(-0.5, -0.5)
      .setDepth(1);

    const startText = this.add.text(0, 0, "Press any key to start", {
      fontSize: "40px",
      fontFamily: '"custom-font"',
    }).setOrigin(-2,-6);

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
      .setOrigin(-3, -2.5);
    this.input.keyboard!.on("keydown", () => {
      this.startGame();
    });

    this.addMusic();
  }

  addMusic() {
    this.currentTrack = this.sound.add("backgroundmusic", { loop: true });
    this.currentTrack.play();
    let muteButton = this.add
      .image(30, window.innerHeight - 50, "music_on")
      .setOrigin(0, 0)
      .setInteractive();
    muteButton.setDepth(1000);

    let lastToggleTime = 0;
    const toggleDelay = 500; 

    muteButton.on("pointerdown", () => {
      const currentTime = Date.now();
      if (currentTime - lastToggleTime < toggleDelay) {
        // If the button is pressed again too quickly, don't do anything
        return;
      }
      lastToggleTime = currentTime;

      // Toggle the music state
      if (this.currentTrack) {
        if (this.currentTrack.isPlaying) {
          console.log("Pausing music");
          this.currentTrack.pause();
        } else {
          console.log("Resuming music");
          this.currentTrack.resume();
        }
      }
      muteButton.setTexture(
        this.currentTrack.isPlaying ? "music_on" : "music_off"
      );
    });

    this.events.on("shutdown", () => {
      this.currentTrack.stop();
    });

    // This block creates a key input listener for 'M' key
    this.input.keyboard!.on("keydown-M", () => {
      this.currentTrack.mute = !this.currentTrack.mute;
      muteButton.setTexture(this.currentTrack.mute ? "music_on" : "music_off");
    });

    return;
  }

  startGame() {
    this.scene.start("MainGame");
  }
}
