import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { WorkflowType } from "../types/workflow";
import { WorkflowSelector } from "./WorkflowSelector";

describe("WorkflowSelector", () => {
  test("셀렉터가 렌더링된다", () => {
    render(
      <WorkflowSelector
        selectedWorkflow={WorkflowType.GEMINI_DEFAULT}
        onWorkflowChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("workflow-selector")).toBeInTheDocument();
  });

  test("4개 워크플로우 버튼을 표시한다", () => {
    render(
      <WorkflowSelector
        selectedWorkflow={WorkflowType.GEMINI_DEFAULT}
        onWorkflowChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: /Gemini 기본/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Gemini 픽셀아트/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /n8n 커스텀/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /ComfyUI 커스텀/ })).toBeInTheDocument();
  });

  test("버튼 클릭 시 워크플로우 변경 콜백을 호출한다", () => {
    const onWorkflowChange = vi.fn();

    render(
      <WorkflowSelector
        selectedWorkflow={WorkflowType.GEMINI_DEFAULT}
        onWorkflowChange={onWorkflowChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /n8n 커스텀/ }));

    expect(onWorkflowChange).toHaveBeenCalledWith(WorkflowType.N8N_CUSTOM);
  });
});
