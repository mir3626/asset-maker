import { useEffect, useMemo, useState } from "react";
import {
  createPreset,
  deletePreset,
  duplicatePreset,
  getUserPresets,
  updatePreset,
} from "../api/presetDb";
import { DEFAULT_PRESETS } from "../data/defaultPresets";
import { supabase } from "../lib/supabase";
import type { Preset, PresetFormData } from "../types/preset";

const STORAGE_KEY = "asset-maker-presets";

export interface UsePresetsReturn {
  presets: Preset[];
  userPresets: Preset[];
  selectedPreset: Preset | null;
  loading: boolean;
  selectPreset: (presetId: string | null) => void;
  clearPreset: () => void;
  addPreset: (data: PresetFormData) => Promise<Preset>;
  editPreset: (id: string, data: Partial<PresetFormData>) => Promise<Preset>;
  removePreset: (id: string) => Promise<void>;
  copyPreset: (id: string) => Promise<Preset>;
}

function createDefaultPreset(data: PresetFormData, index: number): Preset {
  const timestamp = new Date(0).toISOString();

  return {
    id: `default-${index + 1}`,
    userId: "default",
    isDefault: true,
    sortOrder: index,
    createdAt: timestamp,
    updatedAt: timestamp,
    ...data,
  };
}

function toLocalPreset(userId: string | null, data: PresetFormData): Preset {
  const timestamp = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    userId: userId ?? "local",
    isDefault: false,
    sortOrder: Date.now(),
    createdAt: timestamp,
    updatedAt: timestamp,
    ...data,
  };
}

function readLocalPresets(): Preset[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as Preset[];
  } catch {
    return [];
  }
}

function writeLocalPresets(presets: Preset[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
}

const defaultPresets = DEFAULT_PRESETS.map(createDefaultPreset);

export function usePresets(userId: string | null): UsePresetsReturn {
  const [userPresets, setUserPresets] = useState<Preset[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setLoading(true);

      try {
        let nextUserPresets: Preset[];

        if (userId && supabase) {
          const remotePresets = await getUserPresets(userId);
          const localPresets = readLocalPresets();

          if (localPresets.length > 0) {
            const migratedPresets = await Promise.all(
              localPresets.map((preset) =>
                createPreset(userId, {
                  name: preset.name,
                  description: preset.description,
                  category: preset.category,
                  gridWidth: preset.gridWidth,
                  gridHeight: preset.gridHeight,
                  outputWidth: preset.outputWidth,
                  outputHeight: preset.outputHeight,
                  promptPrefix: preset.promptPrefix,
                  promptSuffix: preset.promptSuffix,
                  negativePrompt: preset.negativePrompt,
                  colorCount: preset.colorCount,
                  palette: preset.palette,
                  autoRemoveBg: preset.autoRemoveBg,
                  tags: preset.tags,
                }),
              ),
            );

            nextUserPresets = [...migratedPresets, ...remotePresets];
            writeLocalPresets([]);
          } else {
            nextUserPresets = remotePresets;
          }
        } else {
          nextUserPresets = readLocalPresets();
        }

        if (isMounted) {
          setUserPresets(nextUserPresets);
        }
      } catch {
        if (isMounted) {
          setUserPresets(readLocalPresets());
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  useEffect(() => {
    if (userId && supabase) {
      return;
    }

    writeLocalPresets(userPresets);
  }, [userId, userPresets]);

  const presets = useMemo(
    () => [...defaultPresets, ...userPresets],
    [userPresets],
  );

  const selectedPreset = useMemo(
    () => presets.find((preset) => preset.id === selectedId) ?? null,
    [presets, selectedId],
  );

  const addPreset = async (data: PresetFormData) => {
    const created =
      userId && supabase
        ? await createPreset(userId, data)
        : toLocalPreset(userId, data);

    setUserPresets((current) => [created, ...current]);
    return created;
  };

  const editPreset = async (id: string, data: Partial<PresetFormData>) => {
    const updated =
      userId && supabase
        ? await updatePreset(id, data)
        : (() => {
            const currentPreset = userPresets.find((preset) => preset.id === id);

            if (!currentPreset) {
              throw new Error("Preset not found.");
            }

            return {
              ...currentPreset,
              ...data,
              updatedAt: new Date().toISOString(),
            };
          })();

    setUserPresets((current) =>
      current.map((preset) => (preset.id === id ? updated : preset)),
    );
    return updated;
  };

  const removePreset = async (id: string) => {
    const target = userPresets.find((preset) => preset.id === id);

    if (!target) {
      return;
    }

    if (userId && supabase) {
      await deletePreset(id);
    }

    setUserPresets((current) => current.filter((preset) => preset.id !== id));
    setSelectedId((current) => (current === id ? null : current));
  };

  const copyPreset = async (id: string) => {
    const source = presets.find((preset) => preset.id === id);

    if (!source) {
      throw new Error("Preset not found.");
    }

    const duplicated =
      userId && supabase
        ? source.isDefault
          ? await createPreset(userId, {
              name: `${source.name} \uBCF5\uC0AC\uBCF8`,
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
            })
          : await duplicatePreset(id, userId)
        : toLocalPreset(userId, {
            name: `${source.name} \uBCF5\uC0AC\uBCF8`,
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

    setUserPresets((current) => [duplicated, ...current]);
    return duplicated;
  };

  return {
    presets,
    userPresets,
    selectedPreset,
    loading,
    selectPreset: setSelectedId,
    clearPreset: () => setSelectedId(null),
    addPreset,
    editPreset,
    removePreset,
    copyPreset,
  };
}

export default usePresets;
