import {
  generateImage,
  generateMultipleImages,
  isGenerateImageError,
} from "./generateImage";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe("generateImage", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    globalThis.fetch = fetchMock as typeof fetch;
  });

  afterEach(() => {
    fetchMock.mockReset();
  });

  test("returns a data URL on success", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        image: "abc",
        mimeType: "image/png",
      }),
    });

    await expect(generateImage("test prompt")).resolves.toBe(
      "data:image/png;base64,abc",
    );
  });

  test("passes aspectRatio and imageSize in the request body", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        image: "abc",
        mimeType: "image/png",
      }),
    });

    await generateImage("test prompt", {
      aspectRatio: "16:9",
      imageSize: "1K",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/generate",
      expect.objectContaining({
        body: JSON.stringify({
          prompt: "test prompt",
          referenceImage: undefined,
          gridOverlay: undefined,
          model: undefined,
          aspectRatio: "16:9",
          imageSize: "1K",
        }),
      }),
    );
  });

  test("throws the API error message on failure", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: vi.fn().mockResolvedValue({
        error: "request failed",
      }),
    });

    await expect(generateImage("test prompt")).rejects.toThrow("request failed");
  });

  test("identifies image generation errors", () => {
    expect(isGenerateImageError(new Error("boom"))).toBe(true);
    expect(isGenerateImageError("boom")).toBe(false);
  });

  test("calls fetch once per requested variation", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        image: "abc",
        mimeType: "image/png",
      }),
    });

    const results = await generateMultipleImages("test prompt", 3);

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(results).toHaveLength(3);
    expect(results.every((result) => result.status === "success")).toBe(true);
  });
});
