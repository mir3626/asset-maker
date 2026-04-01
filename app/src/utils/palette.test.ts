import { describe, expect, test } from "vitest";
import { extractPalette, rgbToHex } from "./palette";

describe("palette", () => {
  test("rgbToHex가 대문자 HEX를 반환한다", () => {
    expect(rgbToHex(255, 128, 0)).toBe("#FF8000");
  });

  test("extractPalette가 중복 없는 색상 목록을 반환한다", () => {
    const imageData = new ImageData(
      new Uint8ClampedArray([
        255, 0, 0, 255,
        255, 0, 0, 255,
        0, 255, 0, 255,
      ]),
      3,
      1,
    );

    expect(extractPalette(imageData)).toEqual(["#FF0000", "#00FF00"]);
  });

  test("투명 픽셀은 팔레트에서 제외한다", () => {
    const imageData = new ImageData(
      new Uint8ClampedArray([
        255, 255, 255, 0,
        0, 0, 255, 255,
      ]),
      2,
      1,
    );

    expect(extractPalette(imageData)).toEqual(["#0000FF"]);
  });
});
