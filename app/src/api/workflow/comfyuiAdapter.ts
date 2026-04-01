import {
  buildImg2ImgPrompt,
  buildTxt2ImgPrompt,
} from "../../workflows/comfyui/buildPrompt";
import type { WorkflowAdapter } from "./adapter";
import type { WorkflowInput, WorkflowOutput } from "../../types/workflow";

const DEFAULT_WIDTH = 1024;
const DEFAULT_HEIGHT = 1024;
const POLL_INTERVAL_MS = 1000;
const MAX_POLL_ATTEMPTS = 60;

interface ComfyPromptResponse {
  prompt_id?: string;
}

interface ComfyHistoryImage {
  filename: string;
  subfolder?: string;
  type?: string;
}

interface ComfyHistoryNodeOutput {
  images?: ComfyHistoryImage[];
}

interface ComfyHistoryEntry {
  outputs?: Record<string, ComfyHistoryNodeOutput>;
}

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("ComfyUI 이미지 변환에 실패했습니다."));
    };
    reader.onerror = () =>
      reject(new Error("ComfyUI 이미지 변환에 실패했습니다."));
    reader.readAsDataURL(blob);
  });
}

export class ComfyUIAdapter implements WorkflowAdapter {
  validateConfig(config: Record<string, string>): string | null {
    if (!config.serverUrl?.trim()) {
      return "ComfyUI 서버 URL을 입력하세요.";
    }

    return null;
  }

  async execute(input: WorkflowInput): Promise<WorkflowOutput> {
    const validationError = this.validateConfig(input.config);

    if (validationError) {
      throw new Error(validationError);
    }

    const serverUrl = trimTrailingSlash(input.config.serverUrl);
    const workflow = input.referenceImage
      ? buildImg2ImgPrompt(
          input.prompt,
          input.referenceImage.base64,
          DEFAULT_WIDTH,
          DEFAULT_HEIGHT,
        )
      : buildTxt2ImgPrompt(input.prompt, DEFAULT_WIDTH, DEFAULT_HEIGHT);

    const promptResponse = await fetch(`${serverUrl}/prompt`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt: workflow }),
    });

    if (!promptResponse.ok) {
      throw new Error("ComfyUI 프롬프트 전송에 실패했습니다.");
    }

    const promptData = (await promptResponse.json()) as ComfyPromptResponse;
    const promptId = promptData.prompt_id;

    if (!promptId) {
      throw new Error("ComfyUI prompt_id를 받지 못했습니다.");
    }

    for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
      const historyResponse = await fetch(`${serverUrl}/history/${promptId}`);

      if (!historyResponse.ok) {
        throw new Error("ComfyUI 결과 조회에 실패했습니다.");
      }

      const history = (await historyResponse.json()) as Record<
        string,
        ComfyHistoryEntry
      >;
      const images = history[promptId]?.outputs
        ? Object.values(history[promptId].outputs ?? {}).flatMap(
            (output) => output.images ?? [],
          )
        : [];

      if (images.length > 0) {
        const firstImage = images[0];
        const params = new URLSearchParams({
          filename: firstImage.filename,
          subfolder: firstImage.subfolder ?? "",
          type: firstImage.type ?? "output",
        });

        const imageResponse = await fetch(`${serverUrl}/view?${params.toString()}`);

        if (!imageResponse.ok) {
          throw new Error("ComfyUI 이미지 다운로드에 실패했습니다.");
        }

        const blob = await imageResponse.blob();
        return { imageDataUrl: await blobToDataUrl(blob) };
      }

      await sleep(POLL_INTERVAL_MS);
    }

    throw new Error("ComfyUI 결과 대기 시간이 초과되었습니다.");
  }
}
