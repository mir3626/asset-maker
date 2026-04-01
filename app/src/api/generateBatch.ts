import { generateImage, type VariationSlot } from "./generateImage";
import type { GridOverlayData, ReferenceImageData } from "./generateImage";

interface BatchGenerateOptions {
  model?: string;
  referenceImage?: ReferenceImageData;
  gridOverlay?: GridOverlayData;
  aspectRatio?: string;
  imageSize?: string;
}

export async function generateBatchImages(
  prompts: string[],
  options: BatchGenerateOptions,
  onResult: (index: number, result: VariationSlot) => void,
): Promise<VariationSlot[]> {
  const slots: VariationSlot[] = prompts.map(() => ({ status: "pending" }));

  const promises = prompts.map(async (prompt, index) => {
    try {
      const dataUrl = await generateImage(prompt, options);
      const result: VariationSlot = { status: "success", dataUrl };
      slots[index] = result;
      onResult(index, result);
      return result;
    } catch (error) {
      const result: VariationSlot = {
        status: "error",
        error: error instanceof Error ? error.message : String(error),
      };
      slots[index] = result;
      onResult(index, result);
      return result;
    }
  });

  await Promise.allSettled(promises);
  return slots;
}
