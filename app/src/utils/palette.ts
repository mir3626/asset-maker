export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase();
}

export function extractPalette(imageData: ImageData): string[] {
  const colors = new Set<string>();

  for (let index = 0; index < imageData.data.length; index += 4) {
    if (imageData.data[index + 3] === 0) {
      continue;
    }

    colors.add(
      rgbToHex(
        imageData.data[index],
        imageData.data[index + 1],
        imageData.data[index + 2],
      ),
    );
  }

  return Array.from(colors);
}
