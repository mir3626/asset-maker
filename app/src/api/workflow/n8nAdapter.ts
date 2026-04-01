import type { WorkflowAdapter } from "./adapter";
import type { WorkflowInput, WorkflowOutput } from "../../types/workflow";

const REQUEST_TIMEOUT_MS = 60_000;

export class N8nAdapter implements WorkflowAdapter {
  validateConfig(config: Record<string, string>): string | null {
    if (!config.webhookUrl?.trim()) {
      return "웹훅 URL을 입력하세요.";
    }

    return null;
  }

  async execute(input: WorkflowInput): Promise<WorkflowOutput> {
    const validationError = this.validateConfig(input.config);

    if (validationError) {
      throw new Error(validationError);
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS,
    );

    try {
      const response = await fetch(input.config.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: input.prompt,
          referenceImage: input.referenceImage,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("n8n 워크플로우 호출에 실패했습니다.");
      }

      const data = (await response.json()) as {
        imageDataUrl?: string;
        image?: string;
        mimeType?: string;
      };

      if (data.imageDataUrl) {
        return { imageDataUrl: data.imageDataUrl };
      }

      if (data.image && data.mimeType) {
        return { imageDataUrl: `data:${data.mimeType};base64,${data.image}` };
      }

      throw new Error("n8n 응답에 이미지가 없습니다.");
    } finally {
      window.clearTimeout(timeoutId);
    }
  }
}
