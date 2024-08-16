import { SOUNDS } from "@/components/shared/audio";
import { MainGame } from "../scenes/MainGame";
import { EventBus } from "../EventBus";
import { GameEventType } from "../constant";

export class AudioManager {
  currentTrack:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;

  constructor(private world: MainGame) {
    this.currentTrack = world.sound.add("background-music-1", {
      volume: 0.5,
    });
    this.currentTrack.on('end', this.playNextMusic);
    this.currentTrack.play();

    let lastToggleTime = 0;
    const toggleDelay = 500;

    EventBus.on(GameEventType.AudioClick, () => {
      const currentTime = Date.now();
      if (currentTime - lastToggleTime < toggleDelay) {
        // If the button is pressed again too quickly, don't do anything
        return;
      }
      lastToggleTime = currentTime;

      // Toggle the music state
      if (this.currentTrack) {
        if (this.currentTrack.isPlaying) {
          this.currentTrack.pause();
          Object.values(SOUNDS).forEach((SOUND) => (SOUND.volume = 0));
        } else {
          Object.values(SOUNDS).forEach((SOUND) => (SOUND.volume = 1));
          this.currentTrack.resume();
        }
      }
      EventBus.emit(
        GameEventType.AudioClickResponse,
        this.currentTrack.isPlaying
      );
    });

    world.events.on("shutdown", () => {
      this.currentTrack.stop();
    });

    // This block creates a key input listener for 'M' key
    world.input.keyboard!.on("keydown-M", () => {
      this.currentTrack.mute = !this.currentTrack.mute;
      if (this.currentTrack.mute) {
        Object.values(SOUNDS).forEach((SOUND) => (SOUND.volume = 0));
        EventBus.emit(
          GameEventType.AudioClickResponse,
          !this.currentTrack.mute
        );
      } else {
        EventBus.emit(GameEventType.AudioClickResponse, this.currentTrack.mute);
      }
    });
  }
  playNextMusic = () => {
    // Check if there are more audio files
    const nextMusicKey = `background-music-${(Number(this.currentTrack.key.slice(-1)) + 1) % 8}`;
      this.currentTrack = this.world.sound.add(nextMusicKey, {
        volume: 0.5,
      });
      this.currentTrack.on('end', this.playNextMusic);
      this.currentTrack.play();
  };
}
