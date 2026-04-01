import { describe, expect, test } from "vitest";
import { downscale, upscaleImageData } from "./downscale";

function createImageData(width: number, height: number): ImageData {
  return new ImageData(new Uint8ClampedArray(width * height * 4), width, height);
}

describe("downscale", () => {
  test("returns image data with the requested dimensions", () => {
    const source = createImageData(4, 4);

    const result = downscale(source, 2, 2);

    expect(result.width).toBe(2);
    expect(result.height).toBe(2);
  });

  test("2x2 image with 4 different colors downscaled to 1x1 averages all pixels", () => {
    const source = createImageData(2, 2);
    source.data.set([
      255, 0, 0, 255,
      0, 255, 0, 255,
      0, 0, 255, 255,
      255, 255, 255, 255,
    ]);

    const result = downscale(source, 1, 1);

    expect(Array.from(result.data)).toEqual([128, 128, 128, 255]);
  });

  test("uniform color 4x4 image downscaled to 2x2 stays the same color", () => {
    const source = createImageData(4, 4);

    for (let index = 0; index < source.data.length; index += 4) {
      source.data[index] = 12;
      source.data[index + 1] = 34;
      source.data[index + 2] = 56;
      source.data[index + 3] = 255;
    }

    const result = downscale(source, 2, 2);

    expect(Array.from(result.data)).toEqual([
      12, 34, 56, 255,
      12, 34, 56, 255,
      12, 34, 56, 255,
      12, 34, 56, 255,
    ]);
  });

  test("3x3 to 2x2 downscale handles non-integer ratios", () => {
    const source = createImageData(3, 3);

    for (let y = 0; y < 3; y += 1) {
      for (let x = 0; x < 3; x += 1) {
        const index = (y * 3 + x) * 4;
        const value = (y * 3 + x + 1) * 10;
        source.data[index] = value;
        source.data[index + 1] = 0;
        source.data[index + 2] = 0;
        source.data[index + 3] = 255;
      }
    }

    const result = downscale(source, 2, 2);

    expect(Array.from(result.data)).toEqual([
      23, 0, 0, 255,
      37, 0, 0, 255,
      63, 0, 0, 255,
      77, 0, 0, 255,
    ]);
  });

  test("upscaleImageData returns image data with requested dimensions", () => {
    const source = createImageData(2, 2);

    const result = upscaleImageData(source, 6, 4);

    expect(result.width).toBe(6);
    expect(result.height).toBe(4);
  });
});
