import type { Preset } from "../types/preset";
import "./PresetSelector.css";

interface PresetSelectorProps {
  presets: Preset[];
  selectedId: string | null;
  onSelect: (preset: Preset | null) => void;
  onManageClick: () => void;
}

export const CATEGORY_LABELS: Record<string, string> = {
  character: "캐릭터",
  monster: "몬스터",
  "skill-icon": "스킬 아이콘",
  "item-icon": "아이템 아이콘",
  "map-tile": "맵 타일",
  "ui-element": "UI 요소",
  background: "배경",
  animation: "애니메이션",
  general: "일반",
};

function groupByCategory(presets: Preset[]) {
  return presets.reduce<Record<string, Preset[]>>((groups, preset) => {
    const category = preset.category in CATEGORY_LABELS ? preset.category : "general";
    groups[category] = [...(groups[category] ?? []), preset];
    return groups;
  }, {});
}

export function PresetSelector({
  presets,
  selectedId,
  onSelect,
  onManageClick,
}: PresetSelectorProps) {
  const groupedPresets = groupByCategory(presets);

  return (
    <section className="presetSelector">
      <div className="presetSelectorHeader">
        <label className="presetSelectorLabel" htmlFor="preset-select">
          ◈ 프리셋
        </label>
        <button
          type="button"
          data-testid="preset-manage-button"
          className="presetManageButton"
          onClick={onManageClick}
        >
          ⚙ 프리셋 관리
        </button>
      </div>
      <select
        id="preset-select"
        data-testid="preset-select"
        className="presetSelectorInput"
        value={selectedId ?? ""}
        onChange={(event) => {
          const nextId = event.target.value;
          onSelect(presets.find((preset) => preset.id === nextId) ?? null);
        }}
      >
        <option value="">프리셋 없음</option>
        {Object.entries(groupedPresets).map(([category, items]) => (
          <optgroup
            key={category}
            label={CATEGORY_LABELS[category] ?? CATEGORY_LABELS.general}
          >
            {items.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </section>
  );
}
