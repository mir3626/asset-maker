import { beforeEach, describe, expect, test, vi } from "vitest";

const {
  from,
  insert,
  select,
  single,
  eq,
  order,
  maybeSingle,
  update,
  deleteFn,
} = vi.hoisted(() => ({
  from: vi.fn(),
  insert: vi.fn(),
  select: vi.fn(),
  single: vi.fn(),
  eq: vi.fn(),
  order: vi.fn(),
  maybeSingle: vi.fn(),
  update: vi.fn(),
  deleteFn: vi.fn(),
}));

vi.mock("../lib/supabase", () => ({
  supabase: {
    from,
  },
}));

import {
  createPreset,
  deletePreset,
  duplicatePreset,
  getPresetById,
  getUserPresets,
  updatePreset,
} from "./presetDb";

const baseRow = {
  id: "preset-1",
  user_id: "user-1",
  name: "Original",
  description: "",
  category: "general",
  grid_width: 32,
  grid_height: 32,
  output_width: 256,
  output_height: 256,
  prompt_prefix: "prefix",
  prompt_suffix: "suffix",
  negative_prompt: "negative",
  color_count: 16,
  palette: ["#111111"],
  auto_remove_bg: false,
  tags: ["tag"],
  is_default: false,
  sort_order: 0,
  created_at: "2026-03-30T00:00:00.000Z",
  updated_at: "2026-03-30T00:00:00.000Z",
};

describe("presetDb", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("getUserPresets returns mapped presets", async () => {
    order
      .mockReturnValueOnce({ order })
      .mockResolvedValueOnce({
        data: [baseRow],
        error: null,
      });
    eq.mockReturnValue({ order });
    select.mockReturnValue({ eq });
    from.mockReturnValue({ select });

    const result = await getUserPresets("user-1");

    expect(result).toEqual([
      expect.objectContaining({
        id: "preset-1",
        userId: "user-1",
        promptPrefix: "prefix",
      }),
    ]);
  });

  test("createPreset creates a record", async () => {
    single.mockResolvedValue({
      data: { ...baseRow, name: "Created" },
      error: null,
    });
    select.mockReturnValue({ single });
    insert.mockReturnValue({ select });
    from.mockReturnValue({ insert });

    const result = await createPreset("user-1", {
      name: "Created",
      description: "",
      category: "general",
      gridWidth: 32,
      gridHeight: 32,
      outputWidth: 256,
      outputHeight: 256,
      promptPrefix: "prefix",
      promptSuffix: "suffix",
      negativePrompt: "negative",
      colorCount: 16,
      palette: [],
      autoRemoveBg: false,
      tags: [],
    });

    expect(result.name).toBe("Created");
  });

  test("getPresetById returns null when no row exists", async () => {
    maybeSingle.mockResolvedValue({
      data: null,
      error: null,
    });
    eq.mockReturnValue({ maybeSingle });
    select.mockReturnValue({ eq });
    from.mockReturnValue({ select });

    await expect(getPresetById("missing")).resolves.toBeNull();
  });

  test("updatePreset updates and maps the row", async () => {
    single.mockResolvedValue({
      data: {
        ...baseRow,
        name: "Updated",
        grid_width: 16,
      },
      error: null,
    });
    update.mockReturnValue({ eq: () => ({ select: () => ({ single }) }) });
    from.mockReturnValue({ update });

    const result = await updatePreset("preset-1", {
      name: "Updated",
      gridWidth: 16,
    });

    expect(result.name).toBe("Updated");
    expect(result.gridWidth).toBe(16);
  });

  test("deletePreset deletes the row", async () => {
    eq.mockResolvedValue({ error: null });
    deleteFn.mockReturnValue({ eq });
    from.mockReturnValue({ delete: deleteFn });

    await expect(deletePreset("preset-1")).resolves.toBeUndefined();
  });

  test("duplicatePreset duplicates an existing preset", async () => {
    maybeSingle.mockResolvedValue({
      data: baseRow,
      error: null,
    });
    single.mockResolvedValue({
      data: {
        ...baseRow,
        id: "preset-2",
        user_id: "user-2",
        name: "Original copy",
      },
      error: null,
    });

    from
      .mockReturnValueOnce({
        select: () => ({
          eq: () => ({
            maybeSingle,
          }),
        }),
      })
      .mockReturnValueOnce({
        insert: () => ({
          select: () => ({
            single,
          }),
        }),
      });

    const result = await duplicatePreset("preset-1", "user-2");

    expect(result.id).toBe("preset-2");
    expect(result.userId).toBe("user-2");
    expect(result.name).toContain("copy");
  });

  test("returns null without supabase", async () => {
    vi.resetModules();
    vi.doMock("../lib/supabase", () => ({
      supabase: null,
    }));

    const { getPresetById: getPresetByIdWithoutSupabase } = await import(
      "./presetDb"
    );

    await expect(getPresetByIdWithoutSupabase("preset-1")).resolves.toBeNull();
  });
});
