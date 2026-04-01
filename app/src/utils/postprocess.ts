import { downscale, upscaleForDisplay } from "./downscale";
import { rgbToHex } from "./palette";
import { hexToRgb, quantize, quantizeWithPalette } from "./quantize";
import { removeBackground } from "./removeBackground";

const DISPLAY_BASE = 512;

function loadImageData(dataUrl: string): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;

      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("이미지 로드용 캔버스 컨텍스트를 생성할 수 없습니다."));
        return;
      }

      context.drawImage(image, 0, 0);
      resolve(context.getImageData(0, 0, image.width, image.height));
    };

    image.onerror = () => {
      reject(new Error("이미지를 불러오지 못했습니다."));
    };

    image.src = dataUrl;
  });
}

function cropToAspectRatio(
  imageData: ImageData,
  targetWidth: number,
  targetHeight: number,
): ImageData {
  const sourceAspectRatio = imageData.width / imageData.height;
  const targetAspectRatio = targetWidth / targetHeight;

  let cropWidth = imageData.width;
  let cropHeight = imageData.height;
  let offsetX = 0;
  let offsetY = 0;

  if (sourceAspectRatio > targetAspectRatio) {
    cropWidth = Math.round(imageData.height * targetAspectRatio);
    offsetX = Math.floor((imageData.width - cropWidth) / 2);
  } else if (sourceAspectRatio < targetAspectRatio) {
    cropHeight = Math.round(imageData.width / targetAspectRatio);
    offsetY = Math.floor((imageData.height - cropHeight) / 2);
  }

  const output = new ImageData(cropWidth, cropHeight);

  for (let y = 0; y < cropHeight; y += 1) {
    for (let x = 0; x < cropWidth; x += 1) {
      const sourceIndex =
        ((y + offsetY) * imageData.width + (x + offsetX)) * 4;
      const targetIndex = (y * cropWidth + x) * 4;

      output.data[targetIndex] = imageData.data[sourceIndex];
      output.data[targetIndex + 1] = imageData.data[sourceIndex + 1];
      output.data[targetIndex + 2] = imageData.data[sourceIndex + 2];
      output.data[targetIndex + 3] = imageData.data[sourceIndex + 3];
    }
  }

  return output;
}

export async function runPostProcessPipeline(
  sourceDataUrl: string,
  gridWidth: number,
  gridHeight: number,
  colorCount: number,
  fixedPalette?: string[],
  autoRemoveBg?: boolean,
  outputWidth?: number,
  outputHeight?: number,
): Promise<{
  processedDataUrl: string;
  palette: string[];
  outputDataUrl?: string;
}> {
  const loadedImageData = await loadImageData(sourceDataUrl);
  const croppedImageData = cropToAspectRatio(
    loadedImageData,
    gridWidth || loadedImageData.width,
    gridHeight || loadedImageData.height,
  );
  const skipDownscale = gridWidth <= 0 || gridHeight <= 0;
  const skipQuantize = colorCount <= 0;

  let preparedImageData = croppedImageData;
  if (!skipDownscale) {
    const exactWidth = gridWidth * Math.round(croppedImageData.width / gridWidth);
    const exactHeight = gridHeight * Math.round(croppedImageData.height / gridHeight);
    if (exactWidth !== croppedImageData.width || exactHeight !== croppedImageData.height) {
      preparedImageData = downscale(croppedImageData, exactWidth, exactHeight);
    }
  }

  const downscaledImageData = skipDownscale
    ? preparedImageData
    : downscale(preparedImageData, gridWidth, gridHeight);

  let processedImageData: ImageData;
  let palette: [number, number, number][];

  if (skipQuantize) {
    processedImageData = autoRemoveBg
      ? removeBackground(downscaledImageData)
      : downscaledImageData;
    palette = [];
  } else {
    const derivedPalette = fixedPalette && fixedPalette.length > 0
      ? fixedPalette.map((color) => hexToRgb(color))
      : quantize(downscaledImageData, colorCount).palette;

    const quantizedResult = quantizeWithPalette(downscaledImageData, derivedPalette);
    processedImageData = autoRemoveBg
      ? removeBackground(quantizedResult.imageData)
      : quantizedResult.imageData;
    palette = derivedPalette;
  }

  const hexPalette = palette.map(([r, g, b]) => rgbToHex(r, g, b));
  const actualWidth = processedImageData.width;
  const actualHeight = processedImageData.height;
  const longestSide = Math.max(actualWidth, actualHeight);
  const displayWidth = Math.round((DISPLAY_BASE * actualWidth) / longestSide);
  const displayHeight = Math.round((DISPLAY_BASE * actualHeight) / longestSide);

  const processedDataUrl = upscaleForDisplay(processedImageData, displayWidth, displayHeight);
  const outputDataUrl =
    outputWidth !== undefined && outputHeight !== undefined
      ? upscaleForDisplay(processedImageData, outputWidth, outputHeight)
      : undefined;

  return outputDataUrl === undefined
    ? { processedDataUrl, palette: hexPalette }
    : { processedDataUrl, palette: hexPalette, outputDataUrl };
}
