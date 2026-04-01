import { describe, expect, test, vi } from "vitest";
import { generateImage } from "../generateImage";
import { GeminiAdapter } from "./geminiAdapter";

vi.mock("../generateImage", () => ({
  generateImage: vi.fn(),
}));

describe("GeminiAdapter", () => {
  test("generateImage를 호출해 data url을 반환한다", async () => {
    vi.mocked(generateImage).mockResolvedValue("data:image/png;base64,abc");
    const adapter = new GeminiAdapter();

    const result = await adapter.execute({
      prompt: "테스트 프롬프트",
      model: "gemini-test",
      config: {},
      referenceImage: {
        base64: "abc",
        mimeType: "image/png",
      },
    });

    expect(generateImage).toHaveBeenCalledWith("테스트 프롬프트", {
      model: "gemini-test",
      referenceImage: {
        base64: "abc",
        mimeType: "image/png",
      },
    });
    expect(result.imageDataUrl).toBe("data:image/png;base64,abc");
  });

  test("설정 검증이 필요하지 않다", () => {
    const adapter = new GeminiAdapter();

    expect(adapter.validateConfig({})).toBeNull();
  });
});
