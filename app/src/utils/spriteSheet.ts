function loadImage(imageSrc: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error(`Failed to load sprite image: ${imageSrc}`));
    image.src = imageSrc;
  });
}

export async function composeSpriteSheet(
  images: string[],
  cols: number,
  cellWidth: number,
  cellHeight: number,
  padding = 0,
): Promise<string> {
  const safeCols = Math.max(1, cols);
  const rows = Math.ceil(images.length / safeCols);
  const canvas = document.createElement("canvas");
  const width = safeCols * cellWidth + Math.max(0, safeCols - 1) * padding;
  const height = rows * cellHeight + Math.max(0, rows - 1) * padding;

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context || images.length === 0) {
    return canvas.toDataURL("image/png");
  }

  context.imageSmoothingEnabled = false;

  const loadedImages = await Promise.all(
    images.map((imageSrc) => loadImage(imageSrc)),
  );

  loadedImages.forEach((image, index) => {
    const col = index % safeCols;
    const row = Math.floor(index / safeCols);
    const x = col * (cellWidth + padding);
    const y = row * (cellHeight + padding);

    context.drawImage(image, x, y, cellWidth, cellHeight);
  });

  return canvas.toDataURL("image/png");
}
