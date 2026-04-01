export interface ReferenceImageData {
  base64: string;
  mimeType: string;
}

export interface GridOverlayData {
  base64: string;
  mimeType: string;
}

export interface VariationSlot {
  status: "pending" | "loading" | "success" | "error";
  dataUrl?: string;
  error?: string;
}

interface GenerateImageOptions {
  referenceImage?: ReferenceImageData;
  gridOverlay?: GridOverlayData;
  model?: string;
  aspectRatio?: string;
  imageSize?: string;
}

interface GenerateImageResponse {
  image?: string;
  mimeType?: string;
  error?: string;
}

export async function generateImage(
  prompt: string,
  options?: GenerateImageOptions,
): Promise<string> {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      referenceImage: options?.referenceImage,
      gridOverlay: options?.gridOverlay,
      model: options?.model,
      aspectRatio: options?.aspectRatio,
      imageSize: options?.imageSize,
    }),
  });

  const data = (await response.json()) as GenerateImageResponse;

  if (!response.ok) {
    throw new Error(data.error ?? "이미지 생성에 실패했습니다.");
  }

  if (!data.image || !data.mimeType) {
    throw new Error("응답 이미지 데이터가 올바르지 않습니다.");
  }

  return `data:${data.mimeType};base64,${data.image}`;
}

export async function generateMultipleImages(
  prompt: string,
  count: number,
  options?: GenerateImageOptions,
): Promise<VariationSlot[]> {
  const results = await Promise.allSettled(
    Array.from({ length: count }, () => generateImage(prompt, options)),
  );

  return results.map((result) =>
    result.status === "fulfilled"
      ? { status: "success", dataUrl: result.value }
      : {
          status: "error",
          error:
            result.reason instanceof Error
              ? result.reason.message
              : String(result.reason),
        },
  );
}

export function isGenerateImageError(err: unknown): err is Error {
  return err instanceof Error;
}
