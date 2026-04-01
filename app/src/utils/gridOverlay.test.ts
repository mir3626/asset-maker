import { describe, expect, test } from "vitest";
import {
  extractBase64FromDataUrl,
  getAspectRatioForApi,
  getCanvasSize,
  GRID_PRESET_OPTIONS,
} from "./gridOverlay";

describe("gridOverlay", () => {
  test("calculates canvas size for landscape grids", () => {
    expect(getCanvasSize({ width: 64, height: 36 })).toEqual({
      width: 1024,
      height: 576,
    });
  });

  test("extracts base64 content from a data URL", () => {
    expect(extractBase64FromDataUrl("data:image/png;base64,abc123")).toBe(
      "abc123",
    );
  });

  test("keeps the expected preset count", () => {
    expect(GRID_PRESET_OPTIONS).toHaveLength(16);
  });

  test("includes the original size preset", () => {
    expect(GRID_PRESET_OPTIONS[0]).toEqual({
      label: "원본",
      dims: { width: 0, height: 0 },
    });
  });

  test("includes the 32x48 full-body sprite grid preset", () => {
    expect(
      GRID_PRESET_OPTIONS.some(
        (option) =>
          option.dims.width === 32 &&
          option.dims.height === 48 &&
          option.label.includes("(2:3)"),
      ),
    ).toBe(true);
  });

  test("maps 64x64 to 1:1", () => {
    expect(getAspectRatioForApi(64, 64)).toBe("1:1");
  });

  test("maps 64x48 to 4:3", () => {
    expect(getAspectRatioForApi(64, 48)).toBe("4:3");
  });

  test("maps 48x64 to 3:4", () => {
    expect(getAspectRatioForApi(48, 64)).toBe("3:4");
  });

  test("maps 64x36 to 16:9", () => {
    expect(getAspectRatioForApi(64, 36)).toBe("16:9");
  });

  test("maps 36x64 to 9:16", () => {
    expect(getAspectRatioForApi(36, 64)).toBe("9:16");
  });

  test("maps 128x64 to the closest supported ratio", () => {
    expect(getAspectRatioForApi(128, 64)).toBe("16:9");
  });
});
