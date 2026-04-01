export function downscale(
  imageData: ImageData,
  targetWidth: number,
  targetHeight: number,
): ImageData {
  const sourceWidth = imageData.width;
  const sourceHeight = imageData.height;
  const output = new ImageData(targetWidth, targetHeight);
  const scaleX = sourceWidth / targetWidth;
  const scaleY = sourceHeight / targetHeight;

  for (let y = 0; y < targetHeight; y += 1) {
    const sourceTop = y * scaleY;
    const sourceBottom = (y + 1) * scaleY;
    const startY = Math.floor(sourceTop);
    const endY = Math.ceil(sourceBottom);

    for (let x = 0; x < targetWidth; x += 1) {
      const targetIndex = (y * targetWidth + x) * 4;
      const sourceLeft = x * scaleX;
      const sourceRight = (x + 1) * scaleX;
      const startX = Math.floor(sourceLeft);
      const endX = Math.ceil(sourceRight);
      let totalWeight = 0;
      let totalAlpha = 0;
      let totalRed = 0;
      let totalGreen = 0;
      let totalBlue = 0;

      for (let sourceY = startY; sourceY < endY; sourceY += 1) {
        const yCoverage =
          Math.min(sourceBottom, sourceY + 1) - Math.max(sourceTop, sourceY);

        if (yCoverage <= 0) {
          continue;
        }

        for (let sourceX = startX; sourceX < endX; sourceX += 1) {
          const xCoverage =
            Math.min(sourceRight, sourceX + 1) - Math.max(sourceLeft, sourceX);

          if (xCoverage <= 0) {
            continue;
          }

          const weight = xCoverage * yCoverage;
          const sourceIndex = (sourceY * sourceWidth + sourceX) * 4;
          const alpha = imageData.data[sourceIndex + 3];

          totalWeight += weight;
          totalAlpha += alpha * weight;
          totalRed += imageData.data[sourceIndex] * alpha * weight;
          totalGreen += imageData.data[sourceIndex + 1] * alpha * weight;
          totalBlue += imageData.data[sourceIndex + 2] * alpha * weight;
        }
      }

      output.data[targetIndex] =
        totalAlpha === 0 ? 0 : Math.round(totalRed / totalAlpha);
      output.data[targetIndex + 1] =
        totalAlpha === 0 ? 0 : Math.round(totalGreen / totalAlpha);
      output.data[targetIndex + 2] =
        totalAlpha === 0 ? 0 : Math.round(totalBlue / totalAlpha);
      output.data[targetIndex + 3] =
        totalWeight === 0 ? 0 : Math.round(totalAlpha / totalWeight);
    }
  }

  return output;
}

export function upscaleImageData(
  imageData: ImageData,
  displayWidth: number,
  displayHeight: number,
): ImageData {
  const output = new ImageData(displayWidth, displayHeight);

  for (let y = 0; y < displayHeight; y += 1) {
    const sourceY = Math.min(
      imageData.height - 1,
      Math.floor((y * imageData.height) / displayHeight),
    );

    for (let x = 0; x < displayWidth; x += 1) {
      const sourceX = Math.min(
        imageData.width - 1,
        Math.floor((x * imageData.width) / displayWidth),
      );
      const sourceIndex = (sourceY * imageData.width + sourceX) * 4;
      const targetIndex = (y * displayWidth + x) * 4;

      output.data[targetIndex] = imageData.data[sourceIndex];
      output.data[targetIndex + 1] = imageData.data[sourceIndex + 1];
      output.data[targetIndex + 2] = imageData.data[sourceIndex + 2];
      output.data[targetIndex + 3] = imageData.data[sourceIndex + 3];
    }
  }

  return output;
}

export function upscaleForDisplay(
  imageData: ImageData,
  displayWidth: number,
  displayHeight: number,
): string {
  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = imageData.width;
  sourceCanvas.height = imageData.height;

  const sourceContext = sourceCanvas.getContext("2d");
  if (!sourceContext) {
    throw new Error("원본 캔버스 컨텍스트를 생성할 수 없습니다.");
  }

  sourceContext.putImageData(imageData, 0, 0);

  const displayCanvas = document.createElement("canvas");
  displayCanvas.width = displayWidth;
  displayCanvas.height = displayHeight;

  const displayContext = displayCanvas.getContext("2d");
  if (!displayContext) {
    throw new Error("표시용 캔버스 컨텍스트를 생성할 수 없습니다.");
  }

  displayContext.imageSmoothingEnabled = false;
  displayContext.clearRect(0, 0, displayWidth, displayHeight);
  displayContext.drawImage(
    sourceCanvas,
    0,
    0,
    imageData.width,
    imageData.height,
    0,
    0,
    displayWidth,
    displayHeight,
  );

  return displayCanvas.toDataURL("image/png");
}
