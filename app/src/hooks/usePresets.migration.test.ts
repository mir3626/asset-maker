import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { Preset } from "../types/preset";
import { usePresets } from "./usePresets";

const { getUserPresetsMock, createPresetMock } = vi.hoisted(() => ({
  getUserPresetsMock: vi.fn(),
  createPresetMock: vi.fn(),
}));

vi.mock("../api/presetDb", () => ({
  getUserPresets: getUserPresetsMock,
  createPreset: createPresetMock,
  deletePreset: vi.fn(),
  duplicatePreset: vi.fn(),
  updatePreset: vi.fn(),
}));

vi.mock("../lib/supabase", () => ({
  supabase: {},
}));

describe("usePresets migration", () => {
  beforeEach(() => {
    getUserPresetsMock.mockReset();
    createPresetMock.mockReset();
    window.localStorage.clear();
  });

  test("로그인 시 localStorage 프리셋을 Supabase로 마이그레이션한다", async () => {
    const testPreset: Preset = {
      id: "local-1",
      userId: "local",
      name: "Local preset",
      description: "local preset description",
      category: "general",
      gridWidth: 32,
      gridHeight: 32,
      outputWidth: 512,
      outputHeight: 512,
      promptPrefix: "prefix",
      promptSuffix: "suffix",
      negativePrompt: "negative",
      colorCount: 16,
      palette: ["#000000", "#ffffff"],
      autoRemoveBg: true,
      tags: ["tag-1"],
      isDefault: false,
      sortOrder: 1,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    };

    const migratedPreset: Preset = {
      ...testPreset,
      id: "remote-1",
      userId: "user-1",
      createdAt: "2024-01-02T00:00:00.000Z",
      updatedAt: "2024-01-02T00:00:00.000Z",
    };

    getUserPresetsMock.mockResolvedValue([]);
    createPresetMock.mockResolvedValue(migratedPreset);

    window.localStorage.setItem(
      "asset-maker-presets",
      JSON.stringify([testPreset]),
    );

    const { result } = renderHook(() => usePresets("user-1"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(createPresetMock).toHaveBeenCalledWith("user-1", {
      name: testPreset.name,
      description: testPreset.description,
      category: testPreset.category,
      gridWidth: testPreset.gridWidth,
      gridHeight: testPreset.gridHeight,
      outputWidth: testPreset.outputWidth,
      outputHeight: testPreset.outputHeight,
      promptPrefix: testPreset.promptPrefix,
      promptSuffix: testPreset.promptSuffix,
      negativePrompt: testPreset.negativePrompt,
      colorCount: testPreset.colorCount,
      palette: testPreset.palette,
      autoRemoveBg: testPreset.autoRemoveBg,
      tags: testPreset.tags,
    });
    expect(window.localStorage.getItem("asset-maker-presets")).toBe("[]");
    expect(result.current.userPresets).toEqual([migratedPreset]);
  });
});
