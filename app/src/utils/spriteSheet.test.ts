import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { composeSpriteSheet } from "./spriteSheet";

describe("composeSpriteSheet", () => {
  const drawImage = vi.fn();
  const toDataUrl = vi.fn(() => "data:image/png;base64,sprite-sheet");
  let canvasContext: {
    drawImage: typeof drawImage;
    imageSmoothingEnabled: boolean;
  };
  const originalCreateElement = document.createElement.bind(document);
  const originalImage = globalThis.Image;

  beforeEach(() => {
    drawImage.mockReset();
    toDataUrl.mockClear();
    canvasContext = {
      drawImage,
      imageSmoothingEnabled: true,
    };

    vi.spyOn(document, "createElement").mockImplementation(
      ((tagName: string) => {
        if (tagName !== "canvas") {
          return originalCreateElement(tagName);
        }

        return {
          width: 0,
          height: 0,
          getContext: vi.fn(() => canvasContext),
          toDataURL: toDataUrl,
        } as unknown as HTMLCanvasElement;
      }) as typeof document.createElement,
    );

    class MockImage {
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;

      private imageSrc = "";

      get src() {
        return this.imageSrc;
      }

      set src(value: string) {
        this.imageSrc = value;
        queueMicrotask(() => {
          this.onload?.();
        });
      }
    }

    Object.defineProperty(globalThis, "Image", {
      configurable: true,
      writable: true,
      value: MockImage,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(globalThis, "Image", {
      configurable: true,
      writable: true,
      value: originalImage,
    });
  });

  test("returns a PNG data URL for an empty sprite sheet", async () => {
    const result = await composeSpriteSheet([], 4, 64, 64);

    expect(result).toBe("data:image/png;base64,sprite-sheet");
    expect(toDataUrl).toHaveBeenCalledWith("image/png");
    expect(drawImage).not.toHaveBeenCalled();
  });

  test("draws one image at the top-left cell", async () => {
    await composeSpriteSheet(["data:image/png;base64,one"], 1, 32, 48);

    expect(drawImage).toHaveBeenCalledTimes(1);
    expect(drawImage).toHaveBeenCalledWith(
      expect.objectContaining({ src: "data:image/png;base64,one" }),
      0,
      0,
      32,
      48,
    );
  });

  test("disables image smoothing before drawing to the sprite sheet", async () => {
    await composeSpriteSheet(["data:image/png;base64,one"], 1, 32, 48);

    expect(canvasContext.imageSmoothingEnabled).toBe(false);
  });

  test("draws images across rows using the configured column count", async () => {
    await composeSpriteSheet(
      [
        "data:image/png;base64,one",
        "data:image/png;base64,two",
        "data:image/png;base64,three",
      ],
      2,
      16,
      20,
      4,
    );

    expect(drawImage).toHaveBeenCalledTimes(3);
    expect(drawImage).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ src: "data:image/png;base64,one" }),
      0,
      0,
      16,
      20,
    );
    expect(drawImage).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ src: "data:image/png;base64,two" }),
      20,
      0,
      16,
      20,
    );
    expect(drawImage).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({ src: "data:image/png;base64,three" }),
      0,
      24,
      16,
      20,
    );
  });
});
