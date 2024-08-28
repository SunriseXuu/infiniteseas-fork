export const WORLD_SIZE = 150000;
export const SCALING_FACTOR = 10;
export const PATHFINDING_GRID_SIZE = 10;
export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 5;
export const DRAG_SENSITIVITY = 0.05;
export const ZOOM_SPEED = 0.001;
// export const SHIP_VISIBILITY_ZONE = 100000;

export const SHIP_WIDTH = 390;
export const SHIP_HEIGHT = 300;
export const ISLAND_WIDTH = 2000;
export const ISLAND_HEIGHT = 2000;

export enum GameEventType {
  SceneReady = "current-scene-ready",
  AudioClick = "audio-click",
  AudioClickResponse = "audio-click-response",
  StartSailing = "start-sailing",
  CancelSailing = "cancel-sailing",
  CallToConfirmSailing = "call-to-confirm-sailing",
  FullScreenClick = "fullscreen-click",
  FullScreenClickResponse = "fullscreen-click-response",
  CallToDiscardSailing = "call-to-discard-sailing",
  CallToCombat = "call-to-combat",
  ConfirmCombat = "call-to-confirm-combat",
  SailShip = "sail-ship",
  ResumeShipSailing = "resume-ship-sailing",
  ToggleInteraction = "toggle-interaction",
  SetCameraPosition = "set-camera-position",
  InvokeBattleIfPossible = "invoke-battle-if-possible",
  ClickMapTexture = "click-map-texture",
}
