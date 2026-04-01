import { useMemo, useState } from "react";
import type { Preset, PresetFormData } from "../types/preset";
import { PresetForm } from "./PresetForm";
import "./PresetManager.css";

interface PresetManagerProps {
  isOpen: boolean;
  onClose: () => void;
  presets: Preset[];
  onDelete: (id: string) => void | Promise<void>;
  onDuplicate: (id: string) => void | Promise<void>;
  onCreate: (data: PresetFormData) => void | Promise<void>;
  onEdit: (id: string, data: PresetFormData) => void | Promise<void>;
}

type ViewMode = "list" | "create" | "edit";

function toFormData(preset: Preset): PresetFormData {
  return {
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
  };
}

export function PresetManager({
  isOpen,
  onClose,
  presets,
  onDelete,
  onDuplicate,
  onCreate,
  onEdit,
}: PresetManagerProps) {
  const [view, setView] = useState<ViewMode>("list");
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingPreset = useMemo(
    () => presets.find((preset) => preset.id === editingId) ?? null,
    [editingId, presets],
  );

  if (!isOpen) {
    return null;
  }

  return (
    <div className="presetManagerBackdrop">
      <section className="presetManager" data-testid="preset-manager">
        <div className="presetManagerHeader">
          <h2>⚙ 프리셋 관리</h2>
          <button type="button" onClick={onClose}>
            × 닫기
          </button>
        </div>

        {view === "list" ? (
          <div className="presetManagerListView">
            <button type="button" onClick={() => setView("create")}>
              + 새 프리셋
            </button>
            <div className="presetManagerList">
              {presets.map((preset) => (
                <article key={preset.id} className="presetManagerItem">
                  <div>
                    <strong>{preset.name}</strong>
                    <p>{preset.description}</p>
                  </div>
                  <div className="presetManagerActions">
                    {!preset.isDefault ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(preset.id);
                          setView("edit");
                        }}
                      >
                        ✎ 수정
                      </button>
                    ) : null}
                    <button type="button" onClick={() => void onDuplicate(preset.id)}>
                      ⊕ 복제
                    </button>
                    {!preset.isDefault ? (
                      <button type="button" onClick={() => void onDelete(preset.id)}>
                        × 삭제
                      </button>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {view === "create" ? (
          <PresetForm
            onSubmit={(data) => {
              void onCreate(data);
              setView("list");
            }}
            onCancel={() => setView("list")}
          />
        ) : null}

        {view === "edit" && editingPreset ? (
          <PresetForm
            initialData={toFormData(editingPreset)}
            isEdit={true}
            onSubmit={(data) => {
              void onEdit(editingPreset.id, data);
              setView("list");
            }}
            onCancel={() => setView("list")}
          />
        ) : null}
      </section>
    </div>
  );
}
