import { beforeEach, describe, expect, test, vi } from "vitest";
import * as downscaleModule from "./downscale";
import * as paletteModule from "./palette";
import * as quantizeModule from "./quantize";

vi.mock("./downscale", () => ({
  downscale: vi.fn(),
  upscaleForDisplay: vi.fn(),
}));

vi.mock("./palette", () => ({
  rgbToHex: vi.fn(),
}));

vi.mock("./quantize", () => ({
  hexToRgb: vi.fn(),
  quantize: vi.fn(),
  quantizeWithPalette: vi.fn(),
}));

import { runPostProcessPipeline } from "./postprocess";

describe("postprocess", () => {
  let loadedImageData: ImageData;
  let imageWidth: number;
  let imageHeight: number;
  const downscaledImageData = new ImageData(2, 1);
  const quantizedImageData = new ImageData(2, 1);
  const canvasContext = {
    drawImage: vi.fn(),
    getImageData: vi.fn(),
  };
  const originalCreateElement = document.createElement.bind(document);

  beforeEach(() => {
    loadedImageData = new ImageData(4, 2);
    imageWidth = 4;
    imageHeight = 2;

    canvasContext.drawImage.mockReset();
    canvasContext.getImageData.mockReset();
    canvasContext.getImageData.mockImplementation(() => loadedImageData);

    vi.mocked(downscaleModule.downscale).mockReset();
    vi.mocked(downscaleModule.upscaleForDisplay).mockReset();
    vi.mocked(quantizeModule.quantize).mockReset();
    vi.mocked(quantizeModule.quantizeWithPalette).mockReset();
    vi.mocked(quantizeModule.hexToRgb).mockReset();
    vi.mocked(paletteModule.rgbToHex).mockReset();

    vi.mocked(downscaleModule.downscale).mockImplementation(() => downscaledImageData);
    vi.mocked(downscaleModule.upscaleForDisplay).mockReturnValue("processed-url");
    vi.mocked(quantizeModule.quantize).mockReturnValue({
      imageData: quantizedImageData,
      palette: [[0, 0, 0]],
    });
    vi.mocked(quantizeModule.quantizeWithPalette).mockReturnValue({
      imageData: quantizedImageData,
      palette: [[255, 255, 255]],
    });
    vi.mocked(quantizeModule.hexToRgb).mockImplementation((hex) => {
      if (hex === "#FFFFFF") {
        return [255, 255, 255];
      }

      return [0, 0, 0];
    });
    vi.mocked(paletteModule.rgbToHex).mockImplementation((r, g, b) => {
      return `#${[r, g, b]
        .map((value) => value.toString(16).padStart(2, "0"))
        .join("")}`.toUpperCase();
    });

    vi.spyOn(document, "createElement").mockImplementation((tagName: string) => {
      if (tagName === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: vi.fn().mockReturnValue(canvasContext),
        } as unknown as HTMLCanvasElement;
      }

      return originalCreateElement(tagName);
    });

    class MockImage {
      width = imageWidth;
      height = imageHeight;
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;

      set src(_value: string) {
        this.onload?.();
      }
    }

    vi.stubGlobal("Image", MockImage);
  });

  test("runs the default pipeline and returns preview data", async () => {
    const result = await runPostProcessPipeline("source-url", 2, 1, 8);

    expect(canvasContext.drawImage).toHaveBeenCalled();
    expect(quantizeModule.quantize).toHaveBeenCalledTimes(1);
    expect(vi.mocked(quantizeModule.quantize).mock.calls[0]?.[0]).toMatchObject({
      width: 2,
      height: 1,
    });
    expect(downscaleModule.downscale).toHaveBeenCalledTimes(1);
    expect(downscaleModule.downscale).toHaveBeenCalledWith(expect.any(ImageData), 2, 1);
    expect(quantizeModule.quantizeWithPalette).toHaveBeenCalledWith(
      downscaledImageData,
      [[0, 0, 0]],
    );
    expect(paletteModule.rgbToHex).toHaveBeenCalledWith(0, 0, 0);
    expect(downscaleModule.upscaleForDisplay).toHaveBeenCalledWith(
      quantizedImageData,
      512,
      256,
    );
    expect(result).toEqual({
      processedDataUrl: "processed-url",
      palette: ["#000000"],
    });
    expect(result).not.toHaveProperty("outputDataUrl");
  });

  test("uses fixed palette directly when provided", async () => {
    await runPostProcessPipeline("source-url", 2, 1, 8, ["#FFFFFF"]);

    expect(quantizeModule.hexToRgb).toHaveBeenCalledWith("#FFFFFF");
    expect(quantizeModule.quantize).not.toHaveBeenCalled();
    expect(quantizeModule.quantizeWithPalette).toHaveBeenCalledWith(
      downscaledImageData,
      [[255, 255, 255]],
    );
    expect(paletteModule.rgbToHex).toHaveBeenCalledWith(255, 255, 255);
  });

  test("calculates preview size from the longest side", async () => {
    await runPostProcessPipeline("source-url", 1, 2, 8);

    expect(downscaleModule.upscaleForDisplay).toHaveBeenCalledWith(
      quantizedImageData,
      512,
      256,
    );
  });

  test("returns a dedicated output data url when output dimensions are provided", async () => {
    vi.mocked(downscaleModule.upscaleForDisplay)
      .mockReturnValueOnce("processed-preview-url")
      .mockReturnValueOnce("game-output-url");

    const result = await runPostProcessPipeline(
      "source-url",
      2,
      1,
      8,
      undefined,
      undefined,
      64,
      32,
    );

    expect(downscaleModule.upscaleForDisplay).toHaveBeenNthCalledWith(
      1,
      quantizedImageData,
      512,
      256,
    );
    expect(downscaleModule.upscaleForDisplay).toHaveBeenNthCalledWith(
      2,
      quantizedImageData,
      64,
      32,
    );
    expect(result).toEqual({
      processedDataUrl: "processed-preview-url",
      palette: ["#000000"],
      outputDataUrl: "game-output-url",
    });
  });

  test("downscales the cropped image before palette quantization when the crop is large", async () => {
    loadedImageData = new ImageData(5, 3);
    imageWidth = 5;
    imageHeight = 3;

    await runPostProcessPipeline("source-url", 2, 1, 8);

    expect(downscaleModule.downscale).toHaveBeenNthCalledWith(
      1,
      expect.any(ImageData),
      6,
      3,
    );
    expect(quantizeModule.quantize).toHaveBeenCalledWith(downscaledImageData, 8);
    expect(downscaleModule.downscale).toHaveBeenNthCalledWith(
      2,
      downscaledImageData,
      2,
      1,
    );
  });

  test("skips downscale and quantization for original output", async () => {
    const result = await runPostProcessPipeline("source-url", 0, 0, 0);

    expect(downscaleModule.downscale).not.toHaveBeenCalled();
    expect(quantizeModule.quantize).not.toHaveBeenCalled();
    expect(quantizeModule.quantizeWithPalette).not.toHaveBeenCalled();
    expect(paletteModule.rgbToHex).not.toHaveBeenCalled();
    expect(downscaleModule.upscaleForDisplay).toHaveBeenCalledWith(
      loadedImageData,
      512,
      256,
    );
    expect(result).toEqual({
      processedDataUrl: "processed-url",
      palette: [],
    });
  });
});
