import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import type { Preset } from "../types/preset";
import { PresetSelector } from "./PresetSelector";

const presets: Preset[] = [
  {
    id: "default-1",
    userId: "default",
    name: "Character Portrait",
    description: "",
    category: "character",
    gridWidth: 32,
    gridHeight: 32,
    outputWidth: 256,
    outputHeight: 256,
    promptPrefix: "",
    promptSuffix: "",
    negativePrompt: "",
    colorCount: 16,
    palette: [],
    autoRemoveBg: false,
    tags: [],
    isDefault: true,
    sortOrder: 0,
    createdAt: "2026-03-30T00:00:00.000Z",
    updatedAt: "2026-03-30T00:00:00.000Z",
  },
];

describe("PresetSelector", () => {
  test("renders select", () => {
    render(
      <PresetSelector
        presets={presets}
        selectedId={null}
        onSelect={vi.fn()}
        onManageClick={vi.fn()}
      />,
    );

    expect(screen.getByTestId("preset-select")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Character Portrait" })).toBeInTheDocument();
  });

  test("calls onSelect", () => {
    const onSelect = vi.fn();

    render(
      <PresetSelector
        presets={presets}
        selectedId={null}
        onSelect={onSelect}
        onManageClick={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByTestId("preset-select"), {
      target: { value: "default-1" },
    });

    expect(onSelect).toHaveBeenCalledWith(presets[0]);
  });

  test("calls manage click", () => {
    const onManageClick = vi.fn();

    render(
      <PresetSelector
        presets={presets}
        selectedId={null}
        onSelect={vi.fn()}
        onManageClick={onManageClick}
      />,
    );

    fireEvent.click(screen.getByTestId("preset-manage-button"));

    expect(onManageClick).toHaveBeenCalledTimes(1);
  });
});
