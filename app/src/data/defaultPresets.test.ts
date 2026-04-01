import { describe, expect, test } from "vitest";
import {
  DEFAULT_PRESETS,
  DUNGEON_OF_ABYSS_PALETTE,
} from "./defaultPresets";

describe("defaultPresets", () => {
  test("contains 8 presets", () => {
    expect(DEFAULT_PRESETS).toHaveLength(8);
  });

  test("contains required fields", () => {
    for (const preset of DEFAULT_PRESETS) {
      expect(preset.name).not.toBe("");
      expect(preset.category).not.toBe("");
      expect(preset.gridWidth).toBeGreaterThan(0);
      expect(preset.gridHeight).toBeGreaterThan(0);
      expect(preset.outputWidth).toBeGreaterThan(0);
      expect(preset.outputHeight).toBeGreaterThan(0);
      expect(Array.isArray(preset.tags)).toBe(true);
    }
  });

  test("contains 16 palette colors", () => {
    expect(DUNGEON_OF_ABYSS_PALETTE).toHaveLength(16);
    expect(DUNGEON_OF_ABYSS_PALETTE[0]).toBe("#0A0A19");
    expect(DUNGEON_OF_ABYSS_PALETTE[15]).toBe("#9C27B0");
  });

  test("portrait presets use 32 colors with k-means (no fixed palette)", () => {
    const portraitPresets = DEFAULT_PRESETS.filter((preset) =>
      ["Character Portrait", "Monster Portrait"].includes(preset.name),
    );

    expect(portraitPresets).toHaveLength(2);

    for (const preset of portraitPresets) {
      expect(preset.colorCount).toBe(32);
      expect(preset.palette).toEqual([]);
    }
  });

  test("uses the updated 90s SRPG dark fantasy prompt style", () => {
    expect(DEFAULT_PRESETS).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "Character Portrait",
          promptPrefix:
            "90s SRPG pixel art character portrait, realistic proportions, small sharp eyes, stern serious expression, visible pixel dithering for shading, thick black outlines, front-facing bust shot framed from chest up filling 80% of the frame,",
          promptSuffix:
            "dark gothic dungeon stone wall background with flickering torch, deep shadows, limited dark desaturated color palette, pixel art dithering, no anti-aliasing, somber grim atmosphere, Final Fantasy Tactics and Tactics Ogre style portrait, retro 16-bit dark fantasy RPG aesthetic",
          negativePrompt:
            "cute, chibi, big eyes, cartoon, anime, 3D render, smooth shading, bright saturated colors, cheerful, modern style, blurry, anti-aliased, full body, watercolor, oil painting",
        }),
        expect.objectContaining({
          name: "Dungeon Background",
          promptPrefix:
            "90s SRPG pixel art dungeon environment, atmospheric dark fantasy, pixel dithering,",
          promptSuffix:
            "deep shadows, moody flickering torchlight, stone walls, somber grim atmosphere, limited dark desaturated palette, no characters, Final Fantasy Tactics style background, retro 16-bit dark fantasy RPG aesthetic",
          negativePrompt:
            "blurry, characters, people, UI elements, text, bright colors, smooth shading, 3D, modern style",
        }),
      ]),
    );
  });
});
