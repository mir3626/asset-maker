import { beforeEach, describe, expect, test, vi } from "vitest";
import { deleteAssetFile, getAssetUrl, uploadAsset } from "./assetStorage";

const upload = vi.fn();
const getPublicUrl = vi.fn();
const remove = vi.fn();
const { storageFrom } = vi.hoisted(() => ({
  storageFrom: vi.fn(),
}));

vi.mock("../lib/supabase", () => ({
  supabase: {
    storage: {
      from: storageFrom,
    },
  },
}));

describe("assetStorage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("uploadAsset 성공", async () => {
    vi.spyOn(Date, "now").mockReturnValue(1234);
    upload.mockResolvedValue({
      data: { path: "user-1/1234-file.png" },
      error: null,
    });
    storageFrom.mockReturnValue({ upload });

    const result = await uploadAsset(
      "user-1",
      new Blob(["image"], { type: "image/png" }),
      "file.png",
    );

    expect(result).toBe("user-1/1234-file.png");
  });

  test("getAssetUrl 반환", async () => {
    getPublicUrl.mockReturnValue({
      data: {
        publicUrl: "https://cdn.example.com/assets/file.png",
      },
    });
    storageFrom.mockReturnValue({ getPublicUrl });

    await expect(getAssetUrl("user-1/file.png")).resolves.toBe(
      "https://cdn.example.com/assets/file.png",
    );
  });

  test("supabase null일 때 빈 문자열", async () => {
    vi.resetModules();
    vi.doMock("../lib/supabase", () => ({
      supabase: null,
    }));

    const { getAssetUrl: getAssetUrlWithoutSupabase } = await import(
      "./assetStorage"
    );

    await expect(getAssetUrlWithoutSupabase("user-1/file.png")).resolves.toBe(
      "",
    );
  });

  test("deleteAssetFile 성공", async () => {
    remove.mockResolvedValue({ error: null });
    storageFrom.mockReturnValue({ remove });

    await expect(deleteAssetFile("user-1/file.png")).resolves.toBeUndefined();
  });
});
