import { describe, expect, test } from "vitest";
import { WorkflowType } from "../../types/workflow";
import { ComfyUIAdapter } from "./comfyuiAdapter";
import { GeminiAdapter } from "./geminiAdapter";
import { N8nAdapter } from "./n8nAdapter";
import {
  getAdapterForWorkflow,
  getWorkflowById,
  WORKFLOW_DEFINITIONS,
} from "./registry";

describe("workflow registry", () => {
  test("4개의 워크플로우 정의를 제공한다", () => {
    expect(WORKFLOW_DEFINITIONS).toHaveLength(4);
  });

  test("워크플로우별 어댑터를 반환한다", () => {
    expect(getAdapterForWorkflow(WorkflowType.GEMINI_DEFAULT)).toBeInstanceOf(
      GeminiAdapter,
    );
    expect(getAdapterForWorkflow(WorkflowType.N8N_CUSTOM)).toBeInstanceOf(
      N8nAdapter,
    );
    expect(getAdapterForWorkflow(WorkflowType.COMFYUI_CUSTOM)).toBeInstanceOf(
      ComfyUIAdapter,
    );
  });

  test("id로 워크플로우를 조회한다", () => {
    expect(getWorkflowById(WorkflowType.GEMINI_PIXELART)?.id).toBe(
      WorkflowType.GEMINI_PIXELART,
    );
    expect(getWorkflowById("missing")).toBeUndefined();
  });
});
