import { describe, expect, test, vi } from "vitest";
import { N8nAdapter } from "./n8nAdapter";

describe("N8nAdapter", () => {
  test("webhookUrl이 없으면 검증 오류를 반환한다", () => {
    const adapter = new N8nAdapter();

    expect(adapter.validateConfig({})).toBe("웹훅 URL을 입력하세요.");
  });

  test("웹훅 응답의 imageDataUrl을 반환한다", async () => {
    const adapter = new N8nAdapter();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        imageDataUrl: "data:image/png;base64,abc",
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const result = await adapter.execute({
      prompt: "n8n 테스트",
      config: { webhookUrl: "https://example.com/hook" },
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.com/hook",
      expect.objectContaining({
        method: "POST",
      }),
    );
    expect(result.imageDataUrl).toBe("data:image/png;base64,abc");
    vi.unstubAllGlobals();
  });
});
