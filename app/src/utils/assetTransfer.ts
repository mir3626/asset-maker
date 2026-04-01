const assetStore = new Map<string, string>();

export function registerAsset(id: string, dataUrl: string): void {
  assetStore.set(id, dataUrl);
}

export function getAsset(id: string): string | undefined {
  return assetStore.get(id);
}

export function unregisterAsset(id: string): void {
  assetStore.delete(id);
}
