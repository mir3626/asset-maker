import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { MODEL_OPTIONS, ModelSelector } from "./ModelSelector";

describe("ModelSelector", () => {
  test("3개 모델 옵션 렌더링", () => {
    render(
      <ModelSelector
        selectedModel={MODEL_OPTIONS[0].id}
        onModelChange={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  test("selectedModel 값 표시 확인", () => {
    render(
      <ModelSelector
        selectedModel={MODEL_OPTIONS[1].id}
        onModelChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("model-select")).toHaveValue(MODEL_OPTIONS[1].id);
  });

  test("변경 시 onModelChange 호출 확인", () => {
    const onModelChange = vi.fn();

    render(
      <ModelSelector
        selectedModel={MODEL_OPTIONS[0].id}
        onModelChange={onModelChange}
      />,
    );

    fireEvent.change(screen.getByTestId("model-select"), {
      target: { value: MODEL_OPTIONS[2].id },
    });

    expect(onModelChange).toHaveBeenCalledWith(MODEL_OPTIONS[2].id);
  });
});
