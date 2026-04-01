import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { SpriteSheetExport } from "./SpriteSheetExport";

describe("SpriteSheetExport", () => {
  test("드롭존을 렌더링한다", () => {
    render(<SpriteSheetExport />);

    expect(screen.getByTestId("sprite-drop-zone")).toBeInTheDocument();
  });

  test("전체 삭제 버튼이 존재한다", () => {
    render(<SpriteSheetExport />);

    expect(
      screen.getByRole("button", { name: /전체 삭제/ }),
    ).toBeInTheDocument();
  });

  test("이미지가 없을 때 내보내기 버튼이 비활성화된다", () => {
    render(<SpriteSheetExport />);

    expect(screen.getByRole("button", { name: /내보내기/ })).toBeDisabled();
  });
});
