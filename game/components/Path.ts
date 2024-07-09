import { MainGame } from "../scenes/MainGame";

export class PathFinding {
  gridCount: number;
  occupancy: number[];
  overlay!:  Phaser.GameObjects.Graphics;

  constructor(private size = 5000, private gridSize = 50) {
    this.gridCount = Math.ceil(size / gridSize);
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

  lazyRendering(worldScene: MainGame) {
    if (!this.overlay) {
      this.overlay = worldScene.add
        .graphics()
        .setDepth(1000)
        .fillStyle(0x000000, 0.6)
        .fillRect(0, 0, this.size, this.size)
        .setBlendMode(Phaser.BlendModes.MULTIPLY);

      const maskShape = worldScene.make.graphics({ x: 0, y: 0 });
      // Create a Graphics object for the circular cutout
      this.getOccupiedTile().forEach((value) => {
        maskShape
          .setDepth(500)
          .fillStyle(0xffffff, 0.6)
          .beginPath()
          .fillRect(value.x, value.y, 50, 50)
          // .arc(this.world.ship.x, this.world.ship.y, radius, 0, Math.PI * 2, false)
          .fillPath();
      });

      // Apply the mask to the overlay (inverse the mask)
      this.overlay.setMask(maskShape.createGeometryMask().setInvertAlpha());
    }
  }

  //   findDistance(startX, startY, endX, endY){
  //   }
}
