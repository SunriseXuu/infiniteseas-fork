export const WORLD_SIZE = 100000
export const SCALING_FACTOR = 10
export const PATHFINDING_GRID_SIZE = 50

export enum GameEventType {
  SceneReady = "current-scene-ready",
  LoadMainGame = "load-main-game",
  StartSailing = "start-sailing",
  CancelSailing = "cancel-sailing",
  CallToConfirmSailing = "call-to-confirm-sailing",
  ConfirmedSailing = "confirmed-sailing",
  CallToDiscardSailing = "call-to-discard-sailing",
}
