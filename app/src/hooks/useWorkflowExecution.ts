import { useCallback, useState } from "react";
import { getAdapterForWorkflow } from "../api/workflow";
import type {
  ExecutionStatus,
  WorkflowInput,
  WorkflowOutput,
  WorkflowType,
} from "../types/workflow";

interface UseWorkflowExecutionResult {
  executionStatus: ExecutionStatus;
  execute: (
    workflowType: WorkflowType,
    input: WorkflowInput,
  ) => Promise<WorkflowOutput>;
  reset: () => void;
}

export function useWorkflowExecution(): UseWorkflowExecutionResult {
  const [executionStatus, setExecutionStatus] = useState<ExecutionStatus>("idle");

  const execute = useCallback(
    async (workflowType: WorkflowType, input: WorkflowInput) => {
      setExecutionStatus("pending");
      const adapter = getAdapterForWorkflow(workflowType);

      try {
        setExecutionStatus("running");
        const result = await adapter.execute(input);
        setExecutionStatus("success");
        return result;
      } catch (error) {
        setExecutionStatus("error");
        throw error;
      }
    },
    [],
  );

  const reset = useCallback(() => {
    setExecutionStatus("idle");
  }, []);

  return {
    executionStatus,
    execute,
    reset,
  };
}
