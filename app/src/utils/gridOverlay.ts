export interface GridDimensions {
  width: number;
  height: number;
}

export const GRID_PRESET_OPTIONS: Array<{
  label: string;
  dims: GridDimensions;
}> = [
  { label: "원본", dims: { width: 0, height: 0 } },
  { label: "16×16", dims: { width: 16, height: 16 } },
  { label: "32×32", dims: { width: 32, height: 32 } },
  { label: "32×48 (2:3)", dims: { width: 32, height: 48 } },
  { label: "64×64", dims: { width: 64, height: 64 } },
  { label: "128×128", dims: { width: 128, height: 128 } },
  { label: "256×256", dims: { width: 256, height: 256 } },
  { label: "64×48 (4:3)", dims: { width: 64, height: 48 } },
  { label: "48×64 (3:4)", dims: { width: 48, height: 64 } },
  { label: "64×36 (16:9)", dims: { width: 64, height: 36 } },
  { label: "36×64 (9:16)", dims: { width: 36, height: 64 } },
  { label: "128×72 (16:9)", dims: { width: 128, height: 72 } },
  { label: "126×54 (21:9)", dims: { width: 126, height: 54 } },
  { label: "168×72 (21:9)", dims: { width: 168, height: 72 } },
  { label: "128×64 (2:1)", dims: { width: 128, height: 64 } },
  { label: "64×128 (1:2)", dims: { width: 64, height: 128 } },
];

const CANVAS_BASE = 1024;
const API_ASPECT_RATIOS: Array<{ label: string; value: number }> = [
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:4", value: 3 / 4 },
  { label: "16:9", value: 16 / 9 },
  { label: "9:16", value: 9 / 16 },
  { label: "4:1", value: 4 },
  { label: "1:4", value: 1 / 4 },
];

export function getCanvasSize(
  dims: GridDimensions,
): { width: number; height: number } {
  if (dims.width <= 0 || dims.height <= 0) {
    throw new Error("크기는 0보다 커야 합니다.");
  }

  if (dims.width >= dims.height) {
    return {
      width: CANVAS_BASE,
      height: Math.round((CANVAS_BASE * dims.height) / dims.width),
    };
  }

  return {
    width: Math.round((CANVAS_BASE * dims.width) / dims.height),
    height: CANVAS_BASE,
  };
}

export function getAspectRatioForApi(width: number, height: number): string {
  const ratio = width / height;
  let closest = API_ASPECT_RATIOS[0];
  let minDiff = Math.abs(ratio - closest.value);

  for (const aspectRatio of API_ASPECT_RATIOS) {
    const diff = Math.abs(ratio - aspectRatio.value);
    if (diff < minDiff) {
      closest = aspectRatio;
      minDiff = diff;
    }
  }

  return closest.label;
}

export function generateGridOverlay(
  canvasWidth: number,
  canvasHeight: number,
  dims: GridDimensions,
): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("캔버스 컨텍스트를 생성할 수 없습니다.");
  }

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  context.strokeStyle = "rgba(255, 255, 255, 0.45)";
  context.lineWidth = 1;

  const cellWidth = canvasWidth / dims.width;
  const cellHeight = canvasHeight / dims.height;

  context.beginPath();

  for (let x = 0; x <= dims.width; x += 1) {
    const drawX = Math.round(x * cellWidth) + 0.5;
    context.moveTo(drawX, 0);
    context.lineTo(drawX, canvasHeight);
  }

  for (let y = 0; y <= dims.height; y += 1) {
    const drawY = Math.round(y * cellHeight) + 0.5;
    context.moveTo(0, drawY);
    context.lineTo(canvasWidth, drawY);
  }

  context.stroke();

  return canvas.toDataURL("image/png");
}

export function extractBase64FromDataUrl(dataUrl: string): string {
  const separator = "base64,";
  const separatorIndex = dataUrl.indexOf(separator);

  return separatorIndex >= 0
    ? dataUrl.slice(separatorIndex + separator.length)
    : dataUrl;
}
