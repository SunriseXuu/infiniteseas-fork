import { MainGame } from "../scenes/MainGame";
import Easystar from "easystarjs";
import { Curves } from "./Curve";
import { GameEventType, PATHFINDING_GRID_SIZE } from "../constant";
import { EventBus } from "../EventBus";

export class PathFinding {
  gridCount: number;
  occupancy: number[];
  overlay!: Phaser.GameObjects.Graphics;
  easystar = new Easystar.js();
  initialized = false;

  constructor(private world: MainGame) {
    this.gridCount = Math.ceil(this.world.size / PATHFINDING_GRID_SIZE);
    this.occupancy = new Array(this.gridCount * this.gridCount).fill(0);
  }

  // center, size
  addRect(x: number, y: number, width: any, height: any) {
    let startX = Math.ceil((x - width * 0.5) / PATHFINDING_GRID_SIZE);
    let startY = Math.ceil((y - height * 0.5) / PATHFINDING_GRID_SIZE);
    let endX = Math.ceil((x + width * 0.5) / PATHFINDING_GRID_SIZE);
    let endY = Math.ceil((y + height * 0.5) / PATHFINDING_GRID_SIZE);
    for (let i = startX; i < endX; i++) {
      for (let j = startY; j < endY; j++) {
        this.occupancy[j * this.gridCount + i] = 1;
      }
    }
  }

  getOccupiedTile() {
    const occupied = [];
    for (let i = 0; i < this.gridCount; i++) {
      for (let j = 0; j < this.gridCount; j++) {
        if (this.occupancy[j * this.gridCount + i] === 1)
          occupied.push({
            x: i * PATHFINDING_GRID_SIZE,
            y: j * PATHFINDING_GRID_SIZE,
          });
      }
    }
    return occupied;
  }

  lazyInitialization(drawOnMap = false) {
    if (!this.initialized) {
      let grid = Array.from(Array(this.gridCount), () =>
        new Array(this.gridCount).fill(0)
      );

      const occupiedTiles = this.getOccupiedTile();
      occupiedTiles.forEach((value) => {
        grid[value.y / PATHFINDING_GRID_SIZE][
          value.x / PATHFINDING_GRID_SIZE
        ] = 1;
      });

      this.easystar.setGrid(grid);
      this.easystar.setAcceptableTiles([0]);
      this.easystar.enableDiagonals();

      this.easystar.enableCornerCutting();
      if (drawOnMap) {
        this.overlay = this.world.add
          .graphics()
          .setDepth(4)
          .fillStyle(0x000000, 0.2)
          .fillRect(0, 0, this.world.size, this.world.size)
          .setBlendMode(Phaser.BlendModes.MULTIPLY);

        const maskShape = this.world.make.graphics({ x: 0, y: 0 });
        occupiedTiles.forEach((value) => {
          maskShape
            .setDepth(4)
            .fillStyle(0xffffff, 0.8)
            .beginPath()
            .fillRect(value.x, value.y, 50, 50)
            .fillPath();
        });

        this.overlay.setMask(maskShape.createGeometryMask().setInvertAlpha());
      }
    }
  }

  findDistance(
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    displacement: number,
    curve: Curves,
    showCurve = false
  ) {
    
    this.easystar.findPath(
      Math.round(startX / PATHFINDING_GRID_SIZE),
      Math.round(startY / PATHFINDING_GRID_SIZE),
      Math.round(endX / PATHFINDING_GRID_SIZE),
      Math.round(endY / PATHFINDING_GRID_SIZE),
      (path) => {
        if (!path) {
          let direction = new Phaser.Math.Vector2(endX - startX, endY - startY);

          // Normalize the direction vector to get the direction only (length 1)
          direction.normalize();

          this.findDistance(
            startX,
            startY,
            endX - direction.x * 10,
            endY - direction.y * 10,
            Math.sqrt(
              Math.pow(Phaser.Math.Difference(startX, endX), 2) +
                Math.pow(Phaser.Math.Difference(startY, endY), 2)
            ),
            curve,
            showCurve
          );
          return
        }
        
        const actualPath = path.map(({ x, y }) => [
          x * PATHFINDING_GRID_SIZE,
          y * PATHFINDING_GRID_SIZE,
        ]);
        actualPath.unshift([startX, startY])
        curve.createSplineCurve(actualPath, displacement);        
        curve.setVisibility(showCurve)
        EventBus.emit(GameEventType.CallToConfirmSailing, {x: endX, y: endY}, curve.getDistance());
      }
    );
    return this.easystar.calculate();
  }
}
