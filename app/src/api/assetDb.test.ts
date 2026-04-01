import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  deleteAssetRecord,
  getUserAssets,
  saveAssetRecord,
} from "./assetDb";

const single = vi.fn();
const select = vi.fn();
const insert = vi.fn();
const order = vi.fn();
const eq = vi.fn();
const deleteFn = vi.fn();
const { from } = vi.hoisted(() => ({
  from: vi.fn(),
}));

vi.mock("../lib/supabase", () => ({
  supabase: {
    from,
  },
}));

describe("assetDb", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("saveAssetRecord 성공", async () => {
    single.mockResolvedValue({ data: { id: "asset-1" }, error: null });
    select.mockReturnValue({ single });
    insert.mockReturnValue({ select });
    from.mockReturnValue({ insert });

    const result = await saveAssetRecord("user-1", {
      prompt: "테스트 프롬프트",
      storagePath: "user-1/file.png",
    });

    expect(result).toBe("asset-1");
    expect(from).toHaveBeenCalledWith("assets");
  });

  test("getUserAssets 반환", async () => {
    order.mockResolvedValue({
      data: [
        {
          id: "asset-1",
          prompt: "프롬프트",
          storage_path: "user-1/file.png",
          created_at: "2026-03-30T00:00:00.000Z",
        },
      ],
      error: null,
    });
    eq.mockReturnValue({ order });
    select.mockReturnValue({ eq });
    from.mockReturnValue({ select });

    const result = await getUserAssets("user-1");

    expect(result).toEqual([
      {
        id: "asset-1",
        prompt: "프롬프트",
        storagePath: "user-1/file.png",
        createdAt: "2026-03-30T00:00:00.000Z",
      },
    ]);
  });

  test("supabase null일 때 빈 배열", async () => {
    vi.resetModules();
    vi.doMock("../lib/supabase", () => ({
      supabase: null,
    }));

    const { getUserAssets: getUserAssetsWithoutSupabase } = await import(
      "./assetDb"
    );

    await expect(getUserAssetsWithoutSupabase("user-1")).resolves.toEqual([]);
  });

  test("deleteAssetRecord 성공", async () => {
    eq.mockResolvedValue({ error: null });
    deleteFn.mockReturnValue({ eq });
    from.mockReturnValue({ delete: deleteFn });

    await expect(deleteAssetRecord("asset-1")).resolves.toBeUndefined();
  });
});
