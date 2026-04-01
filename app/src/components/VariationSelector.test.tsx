import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { VariationSelector } from "./VariationSelector";

describe("VariationSelector", () => {
  test("renders selector and count", () => {
    render(<VariationSelector count={2} onCountChange={vi.fn()} />);

    expect(screen.getByTestId("variation-selector")).toBeInTheDocument();
    expect(screen.getByTestId("variation-count")).toHaveTextContent("2");
    expect(screen.getByRole("button", { name: "4" })).toBeInTheDocument();
  });

  test("calls onCountChange when count button is clicked", () => {
    const onCountChange = vi.fn();

    render(<VariationSelector count={1} onCountChange={onCountChange} />);

    fireEvent.click(screen.getByRole("button", { name: "3" }));

    expect(onCountChange).toHaveBeenCalledWith(3);
  });

  test("highlights the active count button", () => {
    render(<VariationSelector count={2} onCountChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "2" }).className).toContain("isActive");
  });
});
