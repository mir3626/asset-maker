import { act, renderHook } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import * as workflowRegistry from "../api/workflow";
import { WorkflowType } from "../types/workflow";
import { useWorkflowExecution } from "./useWorkflowExecution";

describe("useWorkflowExecution", () => {
  test("실행 성공 시 상태를 success로 갱신한다", async () => {
    const executeMock = vi.fn().mockResolvedValue({
      imageDataUrl: "data:image/png;base64,abc",
    });

    vi.spyOn(workflowRegistry, "getAdapterForWorkflow").mockReturnValue({
      execute: executeMock,
      validateConfig: () => null,
    });

    const { result } = renderHook(() => useWorkflowExecution());

    await act(async () => {
      await result.current.execute(WorkflowType.N8N_CUSTOM, {
        prompt: "테스트",
        config: {},
      });
    });

    expect(result.current.executionStatus).toBe("success");
  });

  test("reset 호출 시 idle로 되돌린다", async () => {
    const executeMock = vi.fn().mockRejectedValue(new Error("실패"));

    vi.spyOn(workflowRegistry, "getAdapterForWorkflow").mockReturnValue({
      execute: executeMock,
      validateConfig: () => null,
    });

    const { result } = renderHook(() => useWorkflowExecution());

    await act(async () => {
      await expect(
        result.current.execute(WorkflowType.COMFYUI_CUSTOM, {
          prompt: "테스트",
          config: {},
        }),
      ).rejects.toThrow("실패");
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.executionStatus).toBe("idle");
  });
});
