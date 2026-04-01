import type { WorkflowDefinition } from "../types/workflow";
import "./WorkflowSettings.css";

interface WorkflowSettingsProps {
  workflow: WorkflowDefinition;
  config: Record<string, string>;
  onConfigChange: (key: string, value: string) => void;
}

export function WorkflowSettings({
  workflow,
  config,
  onConfigChange,
}: WorkflowSettingsProps) {
  if (workflow.configFields.length === 0) {
    return null;
  }

  return (
    <section className="workflowSettings" data-testid="workflow-settings">
      {workflow.configFields.map((field) => (
          <label key={field.key} className="workflowSettingsField">
            <span>{field.label}</span>
            {field.type === "select" ? (
              <select
                value={config[field.key] ?? ""}
                onChange={(event) => onConfigChange(field.key, event.target.value)}
              >
                <option value="">선택하세요</option>
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type}
                required={field.required}
                placeholder={field.placeholder}
                value={config[field.key] ?? ""}
                onChange={(event) => onConfigChange(field.key, event.target.value)}
              />
            )}
          </label>
        ))}
    </section>
  );
}
