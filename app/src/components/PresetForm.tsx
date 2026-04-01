import { useState } from "react";
import type { PresetCategory, PresetFormData } from "../types/preset";
import { PaletteEditor } from "./PaletteEditor";
import "./PresetForm.css";

interface PresetFormProps {
  initialData?: PresetFormData;
  onSubmit: (data: PresetFormData) => void;
  onCancel: () => void;
  isEdit?: boolean;
}

const defaultFormData: PresetFormData = {
  name: "",
  description: "",
  category: "general",
  gridWidth: 32,
  gridHeight: 32,
  outputWidth: 256,
  outputHeight: 256,
  promptPrefix: "",
  promptSuffix: "",
  negativePrompt: "",
  colorCount: 16,
  palette: [],
  autoRemoveBg: false,
  tags: [],
};

const categoryOptions: Array<{ value: PresetCategory; label: string }> = [
  { value: "character", label: "캐릭터" },
  { value: "monster", label: "몬스터" },
  { value: "skill-icon", label: "스킬 아이콘" },
  { value: "item-icon", label: "아이템 아이콘" },
  { value: "map-tile", label: "맵 타일" },
  { value: "ui-element", label: "UI 요소" },
  { value: "background", label: "배경" },
  { value: "animation", label: "애니메이션" },
  { value: "general", label: "일반" },
];

export function PresetForm({
  initialData,
  onSubmit,
  onCancel,
  isEdit = false,
}: PresetFormProps) {
  const [formData, setFormData] = useState<PresetFormData>(
    initialData ?? defaultFormData,
  );
  const [tagsInput, setTagsInput] = useState((initialData?.tags ?? []).join(", "));

  const updateField = <Key extends keyof PresetFormData>(
    key: Key,
    value: PresetFormData[Key],
  ) => {
    setFormData((current) => ({
      ...current,
      [key]: value,
    }));
  };

  return (
    <form
      className="presetForm"
      data-testid="preset-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({
          ...formData,
          tags: tagsInput
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        });
      }}
    >
      <label>
        이름
        <input
          value={formData.name}
          onChange={(event) => updateField("name", event.target.value)}
          required
        />
      </label>
      <label>
        설명
        <input
          value={formData.description}
          onChange={(event) => updateField("description", event.target.value)}
        />
      </label>
      <label>
        카테고리
        <select
          value={formData.category}
          onChange={(event) =>
            updateField("category", event.target.value as PresetCategory)
          }
        >
          {categoryOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="presetFormGrid">
        <label>
          그리드 너비
          <input
            type="number"
            min={1}
            value={formData.gridWidth}
            onChange={(event) => updateField("gridWidth", Number(event.target.value))}
          />
        </label>
        <label>
          그리드 높이
          <input
            type="number"
            min={1}
            value={formData.gridHeight}
            onChange={(event) => updateField("gridHeight", Number(event.target.value))}
          />
        </label>
        <label>
          출력 너비
          <input
            type="number"
            min={1}
            value={formData.outputWidth}
            onChange={(event) =>
              updateField("outputWidth", Number(event.target.value))
            }
          />
        </label>
        <label>
          출력 높이
          <input
            type="number"
            min={1}
            value={formData.outputHeight}
            onChange={(event) =>
              updateField("outputHeight", Number(event.target.value))
            }
          />
        </label>
      </div>

      <label>
        프롬프트 접두어
        <textarea
          value={formData.promptPrefix}
          onChange={(event) => updateField("promptPrefix", event.target.value)}
          rows={3}
        />
      </label>
      <label>
        프롬프트 접미어
        <textarea
          value={formData.promptSuffix}
          onChange={(event) => updateField("promptSuffix", event.target.value)}
          rows={3}
        />
      </label>
      <label>
        네거티브 프롬프트
        <textarea
          value={formData.negativePrompt}
          onChange={(event) => updateField("negativePrompt", event.target.value)}
          rows={3}
        />
      </label>

      <label>
        색상 수
        <input
          type="number"
          min={1}
          value={formData.colorCount}
          onChange={(event) => updateField("colorCount", Number(event.target.value))}
        />
      </label>

      <label className="presetFormCheckbox">
        <input
          type="checkbox"
          checked={formData.autoRemoveBg}
          onChange={(event) => updateField("autoRemoveBg", event.target.checked)}
        />
        자동 배경 제거
      </label>

      <label>
        태그
        <input
          value={tagsInput}
          onChange={(event) => setTagsInput(event.target.value)}
          placeholder="portrait, character"
        />
      </label>

      <PaletteEditor
        palette={formData.palette}
        onChange={(palette) => updateField("palette", palette)}
      />

      <div className="presetFormActions">
        <button type="submit">
          {isEdit ? "프리셋 저장" : "프리셋 생성"}
        </button>
        <button type="button" onClick={onCancel}>
          취소
        </button>
      </div>
    </form>
  );
}
