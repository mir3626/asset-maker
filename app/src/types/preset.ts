export interface Preset {
  id: string;
  userId: string;
  name: string;
  description: string;
  category: string;
  gridWidth: number;
  gridHeight: number;
  outputWidth: number;
  outputHeight: number;
  promptPrefix: string;
  promptSuffix: string;
  negativePrompt: string;
  colorCount: number;
  palette: string[];
  autoRemoveBg: boolean;
  tags: string[];
  isDefault: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PresetFormData {
  name: string;
  description: string;
  category: string;
  gridWidth: number;
  gridHeight: number;
  outputWidth: number;
  outputHeight: number;
  promptPrefix: string;
  promptSuffix: string;
  negativePrompt: string;
  colorCount: number;
  palette: string[];
  autoRemoveBg: boolean;
  tags: string[];
}

export type PresetCategory =
  | "character"
  | "monster"
  | "skill-icon"
  | "item-icon"
  | "map-tile"
  | "ui-element"
  | "background"
  | "animation"
  | "general";
