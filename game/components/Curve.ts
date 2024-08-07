import * as Phaser from "phaser";
import { MainGame } from "../scenes/MainGame";
import Ship from "./Ship";
import { SCALING_FACTOR, SHIP_HEIGHT, SHIP_WIDTH } from "../constant";

export class Curves {
  graphic!: Phaser.GameObjects.Graphics;
  curve!: Phaser.Curves.Spline;
  path = { t: 0, vec: new Phaser.Math.Vector2() };
  // iframeShip!: Phaser.GameObjects.Sprite;
  tween!: Phaser.Tweens.Tween;
  objectToSail!: Ship | Phaser.GameObjects.Sprite;

  constructor(private world: MainGame) {}

  // createBezierCurve(
  //   startPoint: Phaser.Math.Vector2,
  //   endPoint: Phaser.Math.Vector2,
  //   distance: number
  // ) {
  //   this.destroy();
  //   this.graphic = this.world.add.graphics();
  //   let controlPoint =
  //     startPoint.y > endPoint.y
  //       ? new Phaser.Math.Vector2(
  //           (startPoint.x + endPoint.x) * 0.475,
  //           (startPoint.y + endPoint.y) * 0.525
  //         )
  //       : new Phaser.Math.Vector2(
  //           (startPoint.x + endPoint.x) * 0.525,
  //           (startPoint.y + endPoint.y) * 0.475
  //         );

  //   this.curve = new Phaser.Curves.CubicBezier(
  //     startPoint,
  //     controlPoint,
  //     controlPoint,
  //     endPoint
  //   );

  //   const numberOfPoints =
  //     distance > 2500 ? 256 : distance > 1000 ? 128 : distance > 500 ? 64 : 32;

  //   const points = this.curve.getSpacedPoints(numberOfPoints);
  //   //   graphic
  //   this.graphic.clear();

  //   //  Draw the curve through the points
  //   this.graphic.lineStyle(1, 0xffffff, 1);

  //   this.graphic.fillStyle(0xffffff, 1);

  //   this.graphic.setDepth(6);

  //   for (let i = 0; i < points.length; i++) {
  //     this.graphic.fillCircle(points[i].x, points[i].y, 2);
  //   }
  // }

  createSplineCurve(points: number[][], displacement: number) {
    this.destroy();
    this.graphic = this.world.add.graphics();
    this.curve = new Phaser.Curves.Spline(points);
    this.path = { t: 0, vec: new Phaser.Math.Vector2() };
    // this.iframeShip = this.world.add
    //   .sprite(0, 0, "medium-boat-ship")
    //   .setDisplaySize(SHIP_WIDTH / SCALING_FACTOR, SHIP_HEIGHT / SCALING_FACTOR)
    //   .setDepth(6)
    //   .setAlpha(0.5);

    const numberOfPoints = displacement > 2500 ? 256 : displacement > 1000 ? 128 : displacement > 500 ? 64 : 32;

    this.graphic.clear();

    this.graphic.lineStyle(1, 0xffffff, 1);

    this.curve.draw(this.graphic, numberOfPoints);

    this.graphic.fillStyle(0x000, 1);

    this.graphic.setDepth(6);
    // this.updateSailingObject();
  }

  destroy() {
    this.graphic?.destroy();
    this.tween?.destroy();
    // this.iframeShip?.destroy();
  }

  getDistance() {
    return this.curve?.getLength();
  }

  setVisibility(visibility: boolean) {
    this.graphic?.setVisible(visibility);
    // this.iframeShip?.setVisible(visibility);
  }

  updateSailingObject(object: any, totalDuration = 5, remainingDuration = 5, loopOnce = false) {
    this.tween?.destroy();
    this.objectToSail = object;
    this.path.t = (totalDuration - remainingDuration) / totalDuration;
    this.tween = this.world.tweens.add({
      targets: this.path,
      t: 1,
      ease: "Sine.easeInOut",
      duration: remainingDuration * 1000,
      repeat: loopOnce ? 0 : -1,
      yoyo: !loopOnce
    });
    
    // this.tween.on("complete", () => {
    //   // console.log('complete', this.world.ship.x, this.world.ship.y)
    //   this.destroy();
    // });
  }

  update() {
    if (this.curve && this.path && this.objectToSail) {
      this.curve.getPoint(this.path.t, this.path.vec);
      // console.log(`sailing path : ${(this.objectToSail as Ship).id || '0x00'} ${this.path.t}`);
      this.objectToSail.setPosition(this.path.vec.x, this.path.vec.y);
    }
  }
}
