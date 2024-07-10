import * as Phaser from "phaser";


export const createBezierCurve = (
  graphics: Phaser.GameObjects.Graphics,
  startPoint: Phaser.Math.Vector2,
  endPoint: Phaser.Math.Vector2
) => {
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
    Math.abs(startPoint.x - endPoint.x) > 2500 ||
    Math.abs(startPoint.y - endPoint.y) > 2500
      ? 256
      : Math.abs(startPoint.x - endPoint.x) > 1000 ||
        Math.abs(startPoint.y - endPoint.y) > 1000
      ? 128
      : Math.abs(startPoint.x - endPoint.x) > 500 ||
        Math.abs(startPoint.y - endPoint.y) > 500
      ? 64
      : 32;

  const points = curve.getSpacedPoints(numberOfPoints);
  //   graphics
  graphics.clear();

  //  Draw the curve through the points
  graphics.lineStyle(1, 0xffffff, 1);

  graphics.fillStyle(0xffffff, 1);

  graphics.setDepth(510)

  for (let i = 0; i < points.length; i++) {
    graphics.fillCircle(points[i].x, points[i].y, 2);
  }

  return graphics;
};
