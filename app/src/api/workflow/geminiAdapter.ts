import { generateImage } from "../generateImage";
import type { WorkflowAdapter } from "./adapter";
import type { WorkflowInput, WorkflowOutput } from "../../types/workflow";

export class GeminiAdapter implements WorkflowAdapter {
  validateConfig(_config: Record<string, string>): string | null {
    return null;
  }

  async execute(input: WorkflowInput): Promise<WorkflowOutput> {
    const imageDataUrl = await generateImage(input.prompt, {
      model: input.model,
      referenceImage: input.referenceImage,
      aspectRatio: input.aspectRatio,
      imageSize: input.imageSize,
    });

    return { imageDataUrl };
  }
}
