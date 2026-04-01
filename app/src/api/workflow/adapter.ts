import type { WorkflowInput, WorkflowOutput } from "../../types/workflow";

export interface WorkflowAdapter {
  execute(input: WorkflowInput): Promise<WorkflowOutput>;
  validateConfig(config: Record<string, string>): string | null;
}
