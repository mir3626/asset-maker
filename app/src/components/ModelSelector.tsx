import "./ModelSelector.css";

export interface ModelOption {
  id: string;
  label: string;
}

export const MODEL_OPTIONS: ModelOption[] = [
  { id: "gemini-2.5-flash-image", label: "Nano Banana (기본)" },
  { id: "gemini-3.1-flash-image-preview", label: "Nano Banana 2" },
  { id: "gemini-3-pro-image-preview", label: "Nano Banana Pro" },
];

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
}

export function ModelSelector({
  selectedModel,
  onModelChange,
}: ModelSelectorProps) {
  return (
    <div className="modelSelector">
      <select
        data-testid="model-select"
        value={selectedModel}
        onChange={(event) => onModelChange(event.target.value)}
      >
        {MODEL_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
