import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { PaletteEditor } from "./PaletteEditor";

describe("PaletteEditor", () => {
  test("renders swatches", () => {
    render(<PaletteEditor palette={["#111111", "#222222"]} onChange={vi.fn()} />);

    expect(screen.getByLabelText("#111111")).toBeInTheDocument();
    expect(screen.getByLabelText("#222222")).toBeInTheDocument();
  });

  test("adds a color", () => {
    const onChange = vi.fn();

    render(<PaletteEditor palette={["#111111"]} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("색상 추가"), {
      target: { value: "#abcdef" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /팔레트에 추가/ }),
    );

    expect(onChange).toHaveBeenCalledWith(["#111111", "#ABCDEF"]);
  });

  test("removes a color", () => {
    const onChange = vi.fn();

    render(<PaletteEditor palette={["#111111"]} onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: /제거/ }));

    expect(onChange).toHaveBeenCalledWith([]);
  });
});
