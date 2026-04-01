import { describe, expect, test } from "vitest";
import { composePrompt } from "./promptComposer";

describe("promptComposer", () => {
  test("returns the user prompt when pixel art mode is disabled", () => {
    expect(composePrompt("hero sprite", false, 64, 64)).toBe("hero sprite");
  });

  test("includes detailed pixel art generation rules", () => {
    expect(composePrompt("hero sprite", true, 64, 32)).toContain(
      `[PIXEL ART GENERATION RULES]
- Output a 1024x512 pixel art image representing a 64x32 grid.`,
    );
  });

  test("combines preset prefix and suffix around the user prompt", () => {
    expect(
      composePrompt("hero sprite", false, 64, 64, {
        promptPrefix: "Cute",
        promptSuffix: "for game UI",
      } as any),
    ).toBe("Cute hero sprite for game UI");
  });

  test("appends the negative prompt instruction when preset negativePrompt exists", () => {
    expect(
      composePrompt("hero sprite", false, 64, 64, {
        negativePrompt: "blurry, text",
      } as any),
    ).toContain(
      "IMPORTANT: Do NOT include any of the following in the generated image: blurry, text",
    );
  });

  test("does not append the negative prompt instruction when preset negativePrompt is empty", () => {
    expect(
      composePrompt("hero sprite", false, 64, 64, {
        negativePrompt: "   ",
      } as any),
    ).not.toContain("Do NOT include");
  });

  test("places the negative prompt instruction after pixel art rules", () => {
    const prompt = composePrompt("hero sprite", true, 64, 32, {
      negativePrompt: "blurry, text",
    } as any);

    expect(prompt).toContain("[PIXEL ART GENERATION RULES]");
    expect(prompt).toContain("Do NOT include");
    expect(
      prompt.indexOf("IMPORTANT: Do NOT include any of the following in the generated image:"),
    ).toBeGreaterThan(prompt.indexOf("[PIXEL ART GENERATION RULES]"));
  });
});
