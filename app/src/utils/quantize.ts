export type RGB = [number, number, number];

export enum ColorCount {
  COLORS_4 = 4,
  COLORS_8 = 8,
  COLORS_16 = 16,
  COLORS_32 = 32,
  COLORS_64 = 64,
  COLORS_128 = 128,
  COLORS_256 = 256,
}

export const COLOR_COUNT_OPTIONS: { label: string; value: number }[] = [
  { label: "원본", value: 0 },
  { label: "4색", value: ColorCount.COLORS_4 },
  { label: "8색", value: ColorCount.COLORS_8 },
  { label: "16색", value: ColorCount.COLORS_16 },
  { label: "32색", value: ColorCount.COLORS_32 },
  { label: "64색", value: ColorCount.COLORS_64 },
  { label: "128색", value: ColorCount.COLORS_128 },
  { label: "256색", value: ColorCount.COLORS_256 },
];

const MAX_ITERATIONS = 30;

function squaredDistance(a: RGB, b: RGB): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];

  return dr * dr + dg * dg + db * db;
}

function cloneRgb(color: RGB): RGB {
  return [color[0], color[1], color[2]];
}

function readPixels(imageData: ImageData): RGB[] {
  const pixels: RGB[] = [];

  for (let index = 0; index < imageData.data.length; index += 4) {
    if (imageData.data[index + 3] === 0) {
      continue;
    }

    pixels.push([
      imageData.data[index],
      imageData.data[index + 1],
      imageData.data[index + 2],
    ]);
  }

  return pixels;
}

function createSeededRandom(seed: number): () => number {
  let current = seed;

  return () => {
    current = (current * 1664525 + 1013904223) % 4294967296;
    return current / 4294967296;
  };
}

function initializeCentroids(pixels: RGB[], colorCount: number): RGB[] {
  if (pixels.length === 0) {
    return Array.from({ length: colorCount }, () => [0, 0, 0] as RGB);
  }

  const random = createSeededRandom(pixels.length * 97 + colorCount);
  const centroids: RGB[] = [
    cloneRgb(pixels[Math.floor(random() * pixels.length)]),
  ];

  while (centroids.length < colorCount) {
    const distances = pixels.map((pixel) => {
      let minimum = Number.POSITIVE_INFINITY;

      for (const centroid of centroids) {
        minimum = Math.min(minimum, squaredDistance(pixel, centroid));
      }

      return minimum;
    });

    const totalDistance = distances.reduce((sum, value) => sum + value, 0);

    if (totalDistance === 0) {
      centroids.push(cloneRgb(pixels[centroids.length % pixels.length]));
      continue;
    }

    const threshold = random() * totalDistance;
    let cumulative = 0;
    let nextIndex = 0;

    for (let index = 0; index < distances.length; index += 1) {
      cumulative += distances[index];
      if (cumulative >= threshold) {
        nextIndex = index;
        break;
      }
    }

    centroids.push(cloneRgb(pixels[nextIndex]));
  }

  return centroids;
}

function assignNearestColor(pixel: RGB, palette: RGB[]): RGB {
  let nearest = palette[0];
  let nearestDistance = squaredDistance(pixel, nearest);

  for (let index = 1; index < palette.length; index += 1) {
    const candidate = palette[index];
    const distance = squaredDistance(pixel, candidate);

    if (distance < nearestDistance) {
      nearest = candidate;
      nearestDistance = distance;
    }
  }

  return nearest;
}

export function quantize(
  imageData: ImageData,
  colorCount: number,
): { imageData: ImageData; palette: RGB[] } {
  const pixels = readPixels(imageData);
  const limitedCount = Math.max(1, Math.min(colorCount, pixels.length || 1));
  let centroids = initializeCentroids(pixels, limitedCount);
  let bucketCounts = new Array(centroids.length).fill(0);

  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration += 1) {
    const buckets = centroids.map(() => ({
      sumR: 0,
      sumG: 0,
      sumB: 0,
      count: 0,
    }));

    for (const pixel of pixels) {
      let nearestIndex = 0;
      let nearestDistance = squaredDistance(pixel, centroids[0]);

      for (let index = 1; index < centroids.length; index += 1) {
        const distance = squaredDistance(pixel, centroids[index]);
        if (distance < nearestDistance) {
          nearestIndex = index;
          nearestDistance = distance;
        }
      }

      const bucket = buckets[nearestIndex];
      bucket.sumR += pixel[0];
      bucket.sumG += pixel[1];
      bucket.sumB += pixel[2];
      bucket.count += 1;
    }

    bucketCounts = buckets.map((bucket) => bucket.count);

    let changed = false;
    centroids = centroids.map((centroid, index) => {
      const bucket = buckets[index];
      if (bucket.count === 0) {
        return centroid;
      }

      const next: RGB = [
        Math.round(bucket.sumR / bucket.count),
        Math.round(bucket.sumG / bucket.count),
        Math.round(bucket.sumB / bucket.count),
      ];

      if (
        next[0] !== centroid[0] ||
        next[1] !== centroid[1] ||
        next[2] !== centroid[2]
      ) {
        changed = true;
      }

      return next;
    });

    if (!changed) {
      break;
    }
  }

  const palette = centroids.filter((_, index) => bucketCounts[index] > 0);

  return quantizeWithPalette(imageData, palette);
}

export function quantizeWithPalette(
  imageData: ImageData,
  palette: RGB[],
): { imageData: ImageData; palette: RGB[] } {
  const safePalette: RGB[] =
    palette.length > 0 ? palette.map(cloneRgb) : [[0, 0, 0]];
  const output = new ImageData(imageData.width, imageData.height);

  for (let index = 0; index < imageData.data.length; index += 4) {
    const alpha = imageData.data[index + 3];

    if (alpha === 0) {
      output.data[index] = 0;
      output.data[index + 1] = 0;
      output.data[index + 2] = 0;
      output.data[index + 3] = 0;
      continue;
    }

    const nearest = assignNearestColor(
      [imageData.data[index], imageData.data[index + 1], imageData.data[index + 2]],
      safePalette,
    );

    output.data[index] = nearest[0];
    output.data[index + 1] = nearest[1];
    output.data[index + 2] = nearest[2];
    output.data[index + 3] = alpha;
  }

  return { imageData: output, palette: safePalette };
}

export function hexToRgb(hex: string): RGB {
  const normalized = hex.trim().replace(/^#/, "");
  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map((value) => `${value}${value}`)
          .join("")
      : normalized;

  if (!/^[\da-fA-F]{6}$/.test(expanded)) {
    throw new Error("유효하지 않은 HEX 색상입니다.");
  }

  return [
    Number.parseInt(expanded.slice(0, 2), 16),
    Number.parseInt(expanded.slice(2, 4), 16),
    Number.parseInt(expanded.slice(4, 6), 16),
  ];
}
