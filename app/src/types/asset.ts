export interface Asset {
  id: string;
  dataUrl: string;
  prompt: string;
  timestamp: number;
  dbId?: string;
  storagePath?: string;
  colorCount?: number;
  gridSize?: string;
}
