import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import type { Asset } from "../types/asset";
import { AssetGallery } from "./AssetGallery";

const assets: Asset[] = [
  {
    id: "asset-1",
    dataUrl: "data:image/png;base64,one",
    prompt: "첫 번째",
    timestamp: 1,
  },
  {
    id: "asset-2",
    dataUrl: "data:image/png;base64,two",
    prompt: "두 번째",
    timestamp: 2,
  },
];

describe("AssetGallery", () => {
  test("assets가 비어 있으면 빈 메시지를 표시한다", () => {
    render(<AssetGallery assets={[]} />);

    expect(screen.getByText("아직 생성된 에셋이 없습니다")).toBeInTheDocument();
  });

  test("assets가 있으면 썸네일을 렌더링한다", () => {
    render(<AssetGallery assets={assets} />);

    expect(screen.getAllByTestId("asset-thumbnail")).toHaveLength(2);
  });

  test("삭제 버튼 클릭 시 onDelete를 호출한다", () => {
    const onDelete = vi.fn();

    render(<AssetGallery assets={assets} onDelete={onDelete} />);

    fireEvent.click(screen.getByRole("button", { name: "첫 번째 삭제" }));

    expect(onDelete).toHaveBeenCalledWith("asset-1");
  });
});
