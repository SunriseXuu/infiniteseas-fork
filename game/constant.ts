export const WORLD_SIZE = 150000;
export const SCALING_FACTOR = 10;
export const PATHFINDING_GRID_SIZE = 50;
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 5;
export const DRAG_SENSITIVITY = 0.05;
export const ZOOM_SPEED = 0.001;
// export const SHIP_VISIBILITY_ZONE = 100000;

export const SHIP_WIDTH = 260;
export const SHIP_HEIGHT = 200;
export const ISLAND_WIDTH = 1000;
export const ISLAND_HEIGHT = 1000;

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
}
