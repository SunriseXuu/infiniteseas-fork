export const WORLD_SIZE = 150000
export const SCALING_FACTOR = 10
export const PATHFINDING_GRID_SIZE = 50
export const MIN_ZOOM = 0.1
export const MAX_ZOOM = 2
export const DRAG_SENSITIVITY = 0.05;
export const ZOOM_SPEED = 0.001;

export enum GameEventType {
  SceneReady = "current-scene-ready",
  LoadMainGame = "load-main-game",
  StartSailing = "start-sailing",
  CancelSailing = "cancel-sailing",
  CallToConfirmSailing = "call-to-confirm-sailing",
  ConfirmedSailing = "confirmed-sailing",
  CallToDiscardSailing = "call-to-discard-sailing",
  CallToCombat = "call-to-combat",
  SailShip = "sail-ship",
  ResumeShipSailing = "resume-ship-sailing",
}
