import { describe, expect, test } from "vitest";
import { removeBackground } from "./removeBackground";

function createImageData(
  width: number,
  height: number,
  fill: [number, number, number, number] = [0, 0, 0, 0],
) {
  const imageData = new ImageData(width, height);

  for (let index = 0; index < imageData.data.length; index += 4) {
    imageData.data[index] = fill[0];
    imageData.data[index + 1] = fill[1];
    imageData.data[index + 2] = fill[2];
    imageData.data[index + 3] = fill[3];
  }

  return imageData;
}

function setPixel(
  imageData: ImageData,
  x: number,
  y: number,
  [red, green, blue, alpha]: [number, number, number, number],
) {
  const index = (y * imageData.width + x) * 4;
  imageData.data[index] = red;
  imageData.data[index + 1] = green;
  imageData.data[index + 2] = blue;
  imageData.data[index + 3] = alpha;
}

function getAlpha(imageData: ImageData, x: number, y: number) {
  return imageData.data[(y * imageData.width + x) * 4 + 3];
}

describe("removeBackground", () => {
  test("returns the original transparent image when no opaque background exists", () => {
    const imageData = createImageData(4, 4);

    const result = removeBackground(imageData);

    expect(Array.from(result.data)).toEqual(Array.from(imageData.data));
    expect(Array.from(result.data).filter((_, index) => index % 4 === 3)).toEqual(
      new Array(16).fill(0),
    );
  });

  test("removes edge-connected background pixels", () => {
    const imageData = createImageData(4, 4, [100, 100, 100, 255]);
    setPixel(imageData, 1, 1, [200, 50, 50, 255]);

    const result = removeBackground(imageData);

    for (let x = 0; x < 4; x += 1) {
      expect(getAlpha(result, x, 0)).toBe(0);
      expect(getAlpha(result, x, 3)).toBe(0);
    }

    for (let y = 1; y < 3; y += 1) {
      expect(getAlpha(result, 0, y)).toBe(0);
      expect(getAlpha(result, 3, y)).toBe(0);
    }

    expect(getAlpha(result, 1, 1)).toBe(255);
  });

  test("removes similar colors when they remain edge-connected", () => {
    const imageData = createImageData(4, 4, [100, 100, 100, 255]);
    setPixel(imageData, 1, 1, [200, 50, 50, 255]);
    setPixel(imageData, 1, 2, [105, 98, 102, 255]);

    const result = removeBackground(imageData);

    expect(getAlpha(result, 1, 2)).toBe(0);
    expect(getAlpha(result, 1, 1)).toBe(255);
  });

  test("preserves matching background color when it is not edge-connected", () => {
    const imageData = createImageData(5, 5, [100, 100, 100, 255]);

    for (let y = 1; y < 4; y += 1) {
      for (let x = 1; x < 4; x += 1) {
        setPixel(imageData, x, y, [200, 50, 50, 255]);
      }
    }

    setPixel(imageData, 2, 2, [100, 100, 100, 255]);

    const result = removeBackground(imageData);

    expect(getAlpha(result, 2, 2)).toBe(255);
    expect(getAlpha(result, 0, 0)).toBe(0);
  });

  test("removes the full edge-connected L-shaped background region", () => {
    // Fill with foreground red, then paint L-shape with background gray
    // L-shape covers top row + left column → gray dominates edges (9 vs 7)
    const imageData = createImageData(5, 5, [200, 50, 50, 255]);

    // Top row: all gray
    for (let x = 0; x < 5; x += 1) {
      setPixel(imageData, x, 0, [100, 100, 100, 255]);
    }
    // Left column (y=1..4): gray
    for (let y = 1; y < 5; y += 1) {
      setPixel(imageData, 0, y, [100, 100, 100, 255]);
    }

    const result = removeBackground(imageData);

    // All L-shape gray pixels should be removed (edge-connected background)
    expect(getAlpha(result, 0, 0)).toBe(0);
    expect(getAlpha(result, 2, 0)).toBe(0);
    expect(getAlpha(result, 4, 0)).toBe(0);
    expect(getAlpha(result, 0, 2)).toBe(0);
    expect(getAlpha(result, 0, 4)).toBe(0);
    // Interior red pixel preserved
    expect(getAlpha(result, 2, 2)).toBe(255);
  });
});
