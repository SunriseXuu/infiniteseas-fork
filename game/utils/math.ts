function between(x: number, min: number, max: number) {
  return x >= min && x <= max;
}

/**
 * Load isLands on Ocean such that there is 10 * 10 islands in a grid of 5000 * 5000
 * giving 1 island a room of 500 * 500 so center would be [(500 * i,j + 250) +- random range]
 */

export function generateislandPoints(gridSize: number, count: number) {
  const points = [];

  const roomSize = gridSize / Math.sqrt(count);

  for (let i = 0; i < Math.sqrt(count); i++) {
    for (let j = 0; j < Math.sqrt(count); j++) {
      const xCenter = roomSize * i + roomSize / 2;
      const yCenter = roomSize * j + roomSize / 2;

      const point = {
        coordinates: {
          x: Math.floor(
            xCenter +
              ((Math.floor(Math.random() * (30 + 30 + 1)) - 30) / 100) *
                roomSize
          ),
          y: Math.floor(
            yCenter +
              ((Math.floor(Math.random() * (30 + 30 + 1)) - 30) / 100) *
                roomSize
          ),
        },
      };
      points.push(point);
    }
  }

  return points;
}
