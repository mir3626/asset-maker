import { describe, expect, test, vi } from "vitest";
import { ComfyUIAdapter } from "./comfyuiAdapter";

describe("ComfyUIAdapter", () => {
  test("serverUrl이 없으면 검증 오류를 반환한다", () => {
    const adapter = new ComfyUIAdapter();

    expect(adapter.validateConfig({})).toBe("ComfyUI 서버 URL을 입력하세요.");
  });

  test("프롬프트 전송 후 결과 이미지를 data url로 반환한다", async () => {
    const adapter = new ComfyUIAdapter();
    const blob = new Blob(["image"], { type: "image/png" });

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ prompt_id: "prompt-1" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          "prompt-1": {
            outputs: {
              "9": {
                images: [
                  {
                    filename: "result.png",
                    subfolder: "",
                    type: "output",
                  },
                ],
              },
            },
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        blob: async () => blob,
      });

    vi.stubGlobal("fetch", fetchMock);

    class MockFileReader {
      public result: string | ArrayBuffer | null = null;
      public onloadend: (() => void) | null = null;
      public onerror: (() => void) | null = null;

      readAsDataURL() {
        this.result = "data:image/png;base64,abc";
        this.onloadend?.();
      }
    }

    vi.stubGlobal("FileReader", MockFileReader as unknown as typeof FileReader);

    const result = await adapter.execute({
      prompt: "comfy 테스트",
      config: { serverUrl: "http://localhost:8188" },
    });

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "http://localhost:8188/prompt",
      expect.objectContaining({ method: "POST" }),
    );
    expect(result.imageDataUrl).toBe("data:image/png;base64,abc");
    vi.unstubAllGlobals();
  });
});
