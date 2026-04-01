import { describe, expect, test } from "vitest";
import { hexToRgb, quantize, quantizeWithPalette } from "./quantize";

function createImageDataFromPixels(
  width: number,
  height: number,
  pixels: number[],
): ImageData {
  return new ImageData(new Uint8ClampedArray(pixels), width, height);
}

describe("quantize", () => {
  test("returns no more colors than requested", () => {
    const imageData = createImageDataFromPixels(2, 1, [
      255, 0, 0, 255,
      0, 0, 255, 255,
    ]);

    const result = quantize(imageData, 2);

    expect(result.palette.length).toBeLessThanOrEqual(2);
  });

  test("filters out centroids that end without any assigned pixels", () => {
    const imageData = createImageDataFromPixels(2, 1, [
      255, 0, 0, 255,
      255, 0, 0, 255,
    ]);

    const result = quantize(imageData, 2);

    expect(result.palette).toEqual([[255, 0, 0]]);
  });

  test("hexToRgb parses a 6-digit hex color", () => {
    expect(hexToRgb("#0A64FF")).toEqual([10, 100, 255]);
  });

  test("quantizeWithPalette maps pixels to the nearest palette color", () => {
    const imageData = createImageDataFromPixels(1, 1, [250, 10, 10, 255]);
    const result = quantizeWithPalette(imageData, [
      [255, 0, 0],
      [0, 0, 255],
    ]);

    expect(Array.from(result.imageData.data.slice(0, 4))).toEqual([
      255, 0, 0, 255,
    ]);
    expect(result.palette).toEqual([
      [255, 0, 0],
      [0, 0, 255],
    ]);
  });
});
