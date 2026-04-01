const BACKGROUND_DISTANCE_THRESHOLD = 900;

function toColorKey(red: number, green: number, blue: number) {
  return `${red},${green},${blue}`;
}

export function removeBackground(imageData: ImageData): ImageData {
  const { data, width, height } = imageData;
  const backgroundCounts = new Map<string, number>();

  const samplePixel = (x: number, y: number) => {
    const index = (y * width + x) * 4;
    const alpha = data[index + 3];

    if (alpha === 0) {
      return;
    }

    const key = toColorKey(data[index], data[index + 1], data[index + 2]);
    backgroundCounts.set(key, (backgroundCounts.get(key) ?? 0) + 1);
  };

  for (let x = 0; x < width; x += 1) {
    samplePixel(x, 0);
    if (height > 1) {
      samplePixel(x, height - 1);
    }
  }

  for (let y = 1; y < height - 1; y += 1) {
    samplePixel(0, y);
    if (width > 1) {
      samplePixel(width - 1, y);
    }
  }

  let backgroundColor: [number, number, number] | null = null;
  let highestCount = 0;

  for (const [key, count] of backgroundCounts.entries()) {
    if (count > highestCount) {
      highestCount = count;
      backgroundColor = key.split(",").map(Number) as [number, number, number];
    }
  }

  const output = new ImageData(width, height);

  if (!backgroundColor) {
    output.data.set(data);
    return output;
  }

  const [bgRed, bgGreen, bgBlue] = backgroundColor;
  output.data.set(data);

  const visited = new Uint8Array(width * height);
  const queue: number[] = [];
  let head = 0;

  const getDistanceSquared = (x: number, y: number) => {
    const index = (y * width + x) * 4;

    return (
      (data[index] - bgRed) ** 2 +
      (data[index + 1] - bgGreen) ** 2 +
      (data[index + 2] - bgBlue) ** 2
    );
  };

  const enqueueIfBackground = (x: number, y: number) => {
    const pixelIndex = y * width + x;

    if (visited[pixelIndex] === 1) {
      return;
    }

    if (getDistanceSquared(x, y) >= BACKGROUND_DISTANCE_THRESHOLD) {
      return;
    }

    visited[pixelIndex] = 1;
    queue.push(pixelIndex);
  };

  for (let x = 0; x < width; x += 1) {
    enqueueIfBackground(x, 0);
    if (height > 1) {
      enqueueIfBackground(x, height - 1);
    }
  }

  for (let y = 1; y < height - 1; y += 1) {
    enqueueIfBackground(0, y);
    if (width > 1) {
      enqueueIfBackground(width - 1, y);
    }
  }

  while (head < queue.length) {
    const pixelIndex = queue[head];
    head += 1;

    const x = pixelIndex % width;
    const y = Math.floor(pixelIndex / width);

    output.data[pixelIndex * 4 + 3] = 0;

    if (x > 0) {
      enqueueIfBackground(x - 1, y);
    }
    if (x + 1 < width) {
      enqueueIfBackground(x + 1, y);
    }
    if (y > 0) {
      enqueueIfBackground(x, y - 1);
    }
    if (y + 1 < height) {
      enqueueIfBackground(x, y + 1);
    }
  }

  return output;
}
