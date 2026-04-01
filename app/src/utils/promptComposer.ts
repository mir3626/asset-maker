import type { Preset } from "../types/preset";

const CANVAS_BASE = 1024;

function getPixelCanvasSize(
  width: number,
  height: number,
): { width: number; height: number } {
  if (width >= height) {
    return {
      width: CANVAS_BASE,
      height: Math.round((CANVAS_BASE * height) / width),
    };
  }

  return {
    width: Math.round((CANVAS_BASE * width) / height),
    height: CANVAS_BASE,
  };
}

export function composePrompt(
  userPrompt: string,
  pixelArtMode: boolean,
  width: number,
  height: number,
  preset?: Preset,
): string {
  const promptPrefix = preset?.promptPrefix?.trim();
  const promptSuffix = preset?.promptSuffix?.trim();
  const negativePrompt = preset?.negativePrompt?.trim();
  const basePrompt = [promptPrefix, userPrompt.trim(), promptSuffix]
    .filter(Boolean)
    .join(" ");

  const sections = [basePrompt];

  if (pixelArtMode) {
    const canvasSize = getPixelCanvasSize(width, height);

    sections.push(`[PIXEL ART GENERATION RULES]
- Output a ${canvasSize.width}x${canvasSize.height} pixel art image representing a ${width}x${height} grid.
- Each grid cell must be filled with exactly one flat color (no gradients, no anti-aliasing within a cell).
- Edges between adjacent cells must be crisp and pixel-aligned with no sub-pixel blending or smoothing.
- Use a limited color palette appropriate for pixel art.
- Do not apply any anti-aliasing, blur, or smooth transitions between colors.
- The overall image should read clearly as retro-style pixel art with a blocky, discrete-pixel aesthetic.`);
  }

  if (negativePrompt) {
    sections.push(
      `IMPORTANT: Do NOT include any of the following in the generated image: ${negativePrompt}`,
    );
  }

  return sections.join("\n\n");
}
