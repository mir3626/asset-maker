import { WORKFLOW_DEFINITIONS } from "../api/workflow";
import { WorkflowType } from "../types/workflow";
import "./WorkflowSelector.css";

interface WorkflowSelectorProps {
  selectedWorkflow: WorkflowType;
  onWorkflowChange: (wf: WorkflowType) => void;
}

export function WorkflowSelector({
  selectedWorkflow,
  onWorkflowChange,
}: WorkflowSelectorProps) {
  return (
    <section className="workflowSelector" data-testid="workflow-selector">
      {WORKFLOW_DEFINITIONS.map((workflow) => (
        <button
          key={workflow.id}
          type="button"
          className={
            workflow.id === selectedWorkflow
              ? "workflowSelectorButton isActive"
              : "workflowSelectorButton"
          }
          disabled={
            workflow.id === WorkflowType.N8N_CUSTOM ||
            workflow.id === WorkflowType.COMFYUI_CUSTOM
          }
          onClick={() => onWorkflowChange(workflow.id)}
        >
          <strong>{workflow.name}</strong>
          <span>{workflow.description}</span>
        </button>
      ))}
    </section>
  );
}
