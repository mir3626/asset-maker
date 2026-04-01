import { supabase } from "../lib/supabase";
import type { Preset, PresetFormData } from "../types/preset";

interface PresetRow {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: string;
  grid_width: number;
  grid_height: number;
  output_width: number;
  output_height: number;
  prompt_prefix: string;
  prompt_suffix: string;
  negative_prompt: string;
  color_count: number;
  palette: string[];
  auto_remove_bg: boolean;
  tags: string[];
  is_default: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

function toPreset(row: PresetRow): Preset {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description,
    category: row.category,
    gridWidth: row.grid_width,
    gridHeight: row.grid_height,
    outputWidth: row.output_width,
    outputHeight: row.output_height,
    promptPrefix: row.prompt_prefix,
    promptSuffix: row.prompt_suffix,
    negativePrompt: row.negative_prompt,
    colorCount: row.color_count,
    palette: row.palette ?? [],
    autoRemoveBg: row.auto_remove_bg,
    tags: row.tags ?? [],
    isDefault: row.is_default,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toPresetInsert(userId: string, data: PresetFormData) {
  return {
    user_id: userId,
    name: data.name,
    description: data.description,
    category: data.category,
    grid_width: data.gridWidth,
    grid_height: data.gridHeight,
    output_width: data.outputWidth,
    output_height: data.outputHeight,
    prompt_prefix: data.promptPrefix,
    prompt_suffix: data.promptSuffix,
    negative_prompt: data.negativePrompt,
    color_count: data.colorCount,
    palette: data.palette,
    auto_remove_bg: data.autoRemoveBg,
    tags: data.tags,
  };
}

function toPresetUpdate(data: Partial<PresetFormData>) {
  return {
    ...(data.name !== undefined ? { name: data.name } : {}),
    ...(data.description !== undefined ? { description: data.description } : {}),
    ...(data.category !== undefined ? { category: data.category } : {}),
    ...(data.gridWidth !== undefined ? { grid_width: data.gridWidth } : {}),
    ...(data.gridHeight !== undefined ? { grid_height: data.gridHeight } : {}),
    ...(data.outputWidth !== undefined ? { output_width: data.outputWidth } : {}),
    ...(data.outputHeight !== undefined ? { output_height: data.outputHeight } : {}),
    ...(data.promptPrefix !== undefined
      ? { prompt_prefix: data.promptPrefix }
      : {}),
    ...(data.promptSuffix !== undefined
      ? { prompt_suffix: data.promptSuffix }
      : {}),
    ...(data.negativePrompt !== undefined
      ? { negative_prompt: data.negativePrompt }
      : {}),
    ...(data.colorCount !== undefined ? { color_count: data.colorCount } : {}),
    ...(data.palette !== undefined ? { palette: data.palette } : {}),
    ...(data.autoRemoveBg !== undefined
      ? { auto_remove_bg: data.autoRemoveBg }
      : {}),
    ...(data.tags !== undefined ? { tags: data.tags } : {}),
  };
}

const PRESET_SELECT =
  "id, user_id, name, description, category, grid_width, grid_height, output_width, output_height, prompt_prefix, prompt_suffix, negative_prompt, color_count, palette, auto_remove_bg, tags, is_default, sort_order, created_at, updated_at";

export async function getUserPresets(userId: string): Promise<Preset[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = (await supabase
    .from("presets")
    .select(PRESET_SELECT)
    .eq("user_id", userId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })) as any;

  if (error) {
    throw error;
  }

  return ((data ?? []) as PresetRow[]).map(toPreset);
}

export async function getPresetById(id: string): Promise<Preset | null> {
  if (!supabase) {
    return null;
  }

  const { data, error } = (await supabase
    .from("presets")
    .select(PRESET_SELECT)
    .eq("id", id)
    .maybeSingle()) as any;

  if (error) {
    throw error;
  }

  return data ? toPreset(data as PresetRow) : null;
}

export async function createPreset(
  userId: string,
  data: PresetFormData,
): Promise<Preset> {
  if (!supabase) {
    throw new Error("Supabase client is not available.");
  }

  const { data: created, error } = (await supabase
    .from("presets")
    .insert(toPresetInsert(userId, data) as any)
    .select(PRESET_SELECT)
    .single()) as any;

  if (error) {
    throw error;
  }

  return toPreset(created as PresetRow);
}

export async function updatePreset(
  id: string,
  data: Partial<PresetFormData>,
): Promise<Preset> {
  if (!supabase) {
    throw new Error("Supabase client is not available.");
  }

  const { data: updated, error } = (await (supabase.from("presets") as any)
    .update(toPresetUpdate(data) as any)
    .eq("id", id)
    .select(PRESET_SELECT)
    .single()) as any;

  if (error) {
    throw error;
  }

  return toPreset(updated as PresetRow);
}

export async function deletePreset(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Supabase client is not available.");
  }

  const { error } = (await supabase.from("presets").delete().eq("id", id)) as any;

  if (error) {
    throw error;
  }
}

export async function duplicatePreset(
  id: string,
  userId: string,
): Promise<Preset> {
  const source = await getPresetById(id);

  if (!source) {
    throw new Error("Preset not found.");
  }

  return createPreset(userId, {
    name: `${source.name} copy`,
    description: source.description,
    category: source.category,
    gridWidth: source.gridWidth,
    gridHeight: source.gridHeight,
    outputWidth: source.outputWidth,
    outputHeight: source.outputHeight,
    promptPrefix: source.promptPrefix,
    promptSuffix: source.promptSuffix,
    negativePrompt: source.negativePrompt,
    colorCount: source.colorCount,
    palette: [...source.palette],
    autoRemoveBg: source.autoRemoveBg,
    tags: [...source.tags],
  });
}
