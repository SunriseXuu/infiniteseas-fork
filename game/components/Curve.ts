import * as Phaser from "phaser";
import { MainGame } from "../scenes/MainGame";

export class Curves {
  graphic!: Phaser.GameObjects.Graphics;

  constructor(private world: MainGame) {}

  createBezierCurve(
    startPoint: Phaser.Math.Vector2,
    endPoint: Phaser.Math.Vector2,
    distance: number
  ) {
    this.destroy();
    this.graphic = this.world.add.graphics();
    let controlPoint =
      startPoint.y > endPoint.y
        ? new Phaser.Math.Vector2(
            (startPoint.x + endPoint.x) * 0.475,
            (startPoint.y + endPoint.y) * 0.525
          )
        : new Phaser.Math.Vector2(
            (startPoint.x + endPoint.x) * 0.525,
            (startPoint.y + endPoint.y) * 0.475
          );

    const curve = new Phaser.Curves.CubicBezier(
      startPoint,
      controlPoint,
      controlPoint,
      endPoint
    );

    const numberOfPoints =
      distance > 2500 ? 256 : distance > 1000 ? 128 : distance > 500 ? 64 : 32;

    const points = curve.getSpacedPoints(numberOfPoints);
    //   graphic
    this.graphic.clear();

    //  Draw the curve through the points
    this.graphic.lineStyle(1, 0xffffff, 1);

    this.graphic.fillStyle(0xffffff, 1);

    this.graphic.setDepth(510);

    for (let i = 0; i < points.length; i++) {
      this.graphic.fillCircle(points[i].x, points[i].y, 2);
    }
  }

  createSplineCurve(path: number[][], distance: number) {
    this.destroy();
    this.graphic = this.world.add.graphics();
    const curve = new Phaser.Curves.Spline(path);

    const numberOfPoints =
      distance > 2500 ? 256 : distance > 1000 ? 128 : distance > 500 ? 64 : 32;

    this.graphic.clear();

    this.graphic.lineStyle(1, 0xffffff, 1);

    curve.draw(this.graphic, numberOfPoints);

    this.graphic.fillStyle(0xffffff, 1);

    this.graphic.setDepth(510);
  }

  destroy() {
    this.graphic?.destroy();
  }
}
