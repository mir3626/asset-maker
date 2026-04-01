import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { usePresets } from "./usePresets";

vi.mock("../lib/supabase", () => ({
  supabase: null,
}));

describe("usePresets", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("loads default presets", async () => {
    const { result } = renderHook(() => usePresets(null));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.presets.length).toBeGreaterThanOrEqual(8);
    expect(result.current.presets[0]?.isDefault).toBe(true);
  });

  test("selects a preset", async () => {
    const { result } = renderHook(() => usePresets(null));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.selectPreset("default-1");
    });

    expect(result.current.selectedPreset?.id).toBe("default-1");
  });

  test("clears selected preset", async () => {
    const { result } = renderHook(() => usePresets(null));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.selectPreset("default-1");
      result.current.clearPreset();
    });

    expect(result.current.selectedPreset).toBeNull();
  });
});
