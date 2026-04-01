import { describe, expect, expectTypeOf, test } from "vitest";
import type { Preset, PresetCategory, PresetFormData } from "./preset";

describe("preset types", () => {
  test("Preset shape", () => {
    const preset: Preset = {
      id: "preset-1",
      userId: "user-1",
      name: "Preset",
      description: "Description",
      category: "general",
      gridWidth: 32,
      gridHeight: 32,
      outputWidth: 256,
      outputHeight: 256,
      promptPrefix: "prefix",
      promptSuffix: "suffix",
      negativePrompt: "negative",
      colorCount: 16,
      palette: ["#000000"],
      autoRemoveBg: false,
      tags: ["tag"],
      isDefault: false,
      sortOrder: 0,
      createdAt: "2026-03-30T00:00:00.000Z",
      updatedAt: "2026-03-30T00:00:00.000Z",
    };

    expect(preset.name).toBe("Preset");
  });

  test("PresetFormData shape", () => {
    const formData: PresetFormData = {
      name: "Form",
      description: "",
      category: "character",
      gridWidth: 32,
      gridHeight: 48,
      outputWidth: 256,
      outputHeight: 384,
      promptPrefix: "front",
      promptSuffix: "back",
      negativePrompt: "no blur",
      colorCount: 16,
      palette: [],
      autoRemoveBg: true,
      tags: ["sprite"],
    };

    expect(formData.autoRemoveBg).toBe(true);
  });

  test("PresetCategory union", () => {
    expectTypeOf<PresetCategory>().toMatchTypeOf<
      | "character"
      | "monster"
      | "skill-icon"
      | "item-icon"
      | "map-tile"
      | "ui-element"
      | "background"
      | "animation"
      | "general"
    >();
  });
});
