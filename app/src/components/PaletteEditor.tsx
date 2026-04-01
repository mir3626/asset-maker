import { useMemo, useState } from "react";
import { DUNGEON_OF_ABYSS_PALETTE } from "../data/defaultPresets";
import "./PaletteEditor.css";

interface PaletteEditorProps {
  palette: string[];
  onChange: (palette: string[]) => void;
}

export function PaletteEditor({ palette, onChange }: PaletteEditorProps) {
  const [nextColor, setNextColor] = useState("#ffffff");
  const normalizedPalette = useMemo(
    () => palette.map((color) => color.toUpperCase()),
    [palette],
  );

  const addColor = (color: string) => {
    const normalized = color.toUpperCase();

    if (normalizedPalette.includes(normalized)) {
      return;
    }

    onChange([...normalizedPalette, normalized]);
  };

  const removeColor = (color: string) => {
    onChange(normalizedPalette.filter((item) => item !== color));
  };

  return (
    <section className="paletteEditor" data-testid="palette-editor">
      <div className="paletteEditorList">
        {normalizedPalette.map((color) => (
          <div key={color} className="paletteEditorSwatchCard">
            <span
              className="paletteEditorSwatch"
              style={{ backgroundColor: color }}
              aria-label={color}
            />
            <span className="paletteEditorValue">{color}</span>
            <button type="button" onClick={() => removeColor(color)}>
              × 제거
            </button>
          </div>
        ))}
      </div>

      <div className="paletteEditorControls">
        <label>
          색상 추가
          <input
            aria-label="색상 추가"
            type="color"
            value={nextColor}
            onChange={(event) => setNextColor(event.target.value)}
          />
        </label>
        <button type="button" onClick={() => addColor(nextColor)}>
          + 팔레트에 추가
        </button>
      </div>

      <div className="paletteEditorRecommendations">
        <strong>🎨 추천 팔레트</strong>
        <div className="paletteEditorRecommendationsList">
          {DUNGEON_OF_ABYSS_PALETTE.map((color) => (
            <button
              key={color}
              type="button"
              className="paletteEditorRecommendation"
              style={{ backgroundColor: color }}
              aria-label={`${color} 추가`}
              onClick={() => addColor(color)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
