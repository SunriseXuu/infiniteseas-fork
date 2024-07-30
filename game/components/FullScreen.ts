import { EventBus } from "../EventBus";
import { GameEventType } from "../constant";
import { MainGame } from "../scenes/MainGame";

export class FullScreenManager {
  constructor(world: MainGame) {
      EventBus.on(GameEventType.FullScreenClick, () => {
      if (world.scale.isFullscreen) {
        EventBus.emit(GameEventType.FullScreenClickResponse, world.scale.isFullscreen)
        world.scale.stopFullscreen();
      } else {
        EventBus.emit(GameEventType.FullScreenClickResponse, !world.scale.isFullscreen)
        world.scale.startFullscreen();
      }
    });

    addEventListener("fullscreenchange", () => {
      if (document.fullscreenElement) EventBus.emit(GameEventType.FullScreenClickResponse, true)
      else EventBus.emit(GameEventType.FullScreenClickResponse, false)
    });
  }
}
