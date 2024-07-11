import { MainGame } from "../scenes/MainGame";
import Easystar from "easystarjs";
import { Curves } from "./Curve";

export class PathFinding {
  gridCount: number;
  occupancy: number[];
  overlay!: Phaser.GameObjects.Graphics;
  easystar = new Easystar.js();
  initialized = false;
  path: {
    x: number;
    y: number;
  }[] = [];

  constructor(private world: MainGame, private gridSize = 50) {
    this.gridCount = Math.ceil(this.world.size / gridSize);
    this.occupancy = new Array(this.gridCount * this.gridCount).fill(0);
  }

  // center, size
  addRect(x: number, y: number, width: any, height: any) {
    let startX = Math.ceil((x - width * 0.5) / this.gridSize);
    let startY = Math.ceil((y - height * 0.5) / this.gridSize);
    let endX = Math.ceil((x + width * 0.5) / this.gridSize);
    let endY = Math.ceil((y + height * 0.5) / this.gridSize);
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
          occupied.push({ x: i * this.gridSize, y: j * this.gridSize });
      }
    }
    return occupied;
  }

  lazyInitialization(worldScene: MainGame, drawOnMap = false) {
    if (!this.initialized) {
      let grid = Array.from(Array(this.gridCount), () =>
        new Array(this.gridCount).fill(0)
      );

      const occupiedTiles = this.getOccupiedTile();
      occupiedTiles.forEach((value) => {
        grid[value.y / this.gridSize][value.x / this.gridSize] = 1;
      });

      this.easystar.setGrid(grid);
      this.easystar.setAcceptableTiles([0]);
      this.easystar.enableDiagonals();

      this.easystar.enableCornerCutting();
      if (drawOnMap) {
        this.overlay = worldScene.add
          .graphics()
          .setDepth(1000)
          .fillStyle(0x000000, 0.6)
          .fillRect(0, 0, this.world.size, this.world.size)
          .setBlendMode(Phaser.BlendModes.MULTIPLY);

        const maskShape = worldScene.make.graphics({ x: 0, y: 0 });
        occupiedTiles.forEach((value) => {
          maskShape
            .setDepth(500)
            .fillStyle(0xffffff, 0.6)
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
    distance: number,
    curve?: Curves
  ) {
    this.path = [];
    this.easystar.findPath(
      Math.round(startX / this.gridSize),
      Math.round(startY / this.gridSize),
      Math.round(endX / this.gridSize),
      Math.round(endY / this.gridSize),
      (path) => {
        const actualPath = path.map(({ x, y }) => [
          x * this.gridSize,
          y * this.gridSize,
        ]);
        this.path = path;
        if (curve) curve.createSplineCurve(actualPath, distance);
      }
    );
    return this.easystar.calculate();
  }
}
