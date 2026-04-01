import type { DragEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { getAsset } from "../utils/assetTransfer";
import { composeSpriteSheet } from "../utils/spriteSheet";
import "./SpriteSheetExport.css";

interface SpriteImage {
  id: string;
  dataUrl: string;
}

export interface SpriteSheetHandle {
  addImage: (dataUrl: string, id?: string) => void;
}

interface SpriteSheetExportProps {
  handleRef?: (handle: SpriteSheetHandle | null) => void;
}

export function SpriteSheetExport({ handleRef }: SpriteSheetExportProps) {
  const [spriteImages, setSpriteImages] = useState<SpriteImage[]>([]);
  const [cols, setCols] = useState(4);
  const [cellWidth, setCellWidth] = useState(64);
  const [cellHeight, setCellHeight] = useState(64);

  const appendImage = (dataUrl: string, id?: string) => {
    if (!dataUrl) {
      return;
    }

    setSpriteImages((current) => [
      ...current,
      { id: id ?? crypto.randomUUID(), dataUrl },
    ]);
  };

  const appendRef = useRef(appendImage);
  appendRef.current = appendImage;

  useEffect(() => {
    handleRef?.({ addImage: (dataUrl, id) => appendRef.current(dataUrl, id) });
    return () => handleRef?.(null);
  }, [handleRef]);

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    const assetId = event.dataTransfer.getData("application/x-asset-id");
    const textData = event.dataTransfer.getData("text/plain");
    const assetDataUrl = assetId ? getAsset(assetId) : undefined;

    if (assetDataUrl) {
      appendImage(assetDataUrl, assetId);
      return;
    }

    if (textData.startsWith("data:image/")) {
      appendImage(textData, assetId || undefined);
      return;
    }

    const files = Array.from(event.dataTransfer.files);

    if (files.length === 0) {
      return;
    }

    const dataUrls = await Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(String(reader.result ?? ""));
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
          }),
      ),
    );

    dataUrls.forEach((dataUrl) => appendImage(dataUrl));
  };

  const handleExport = async () => {
    if (spriteImages.length === 0) {
      return;
    }

    const href = await composeSpriteSheet(
      spriteImages.map((image) => image.dataUrl),
      cols,
      cellWidth,
      cellHeight,
    );
    const link = document.createElement("a");

    link.href = href;
    link.download = "sprite-sheet.png";
    link.click();
  };

  return (
    <section className="spriteSheetExport" data-testid="sprite-sheet-export">
      <h2>스프라이트 시트 내보내기</h2>
      <div
        className="spriteDropZone"
        data-testid="sprite-drop-zone"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => void handleDrop(event)}
      >
        {spriteImages.length === 0 ? (
          <p className="spriteDropHint">
            <span className="spriteDropIcon">+</span>
            이미지를 드래그하거나 파일을 드롭해서 스프라이트 시트에 추가하세요
          </p>
        ) : (
          <div className="spritePreviewGrid">
            {spriteImages.map((image) => (
              <div key={image.id} className="spritePreviewItem">
                <img src={image.dataUrl} alt="스프라이트 시트 미리보기" />
                <button
                  type="button"
                  className="spriteRemoveButton"
                  aria-label="삭제"
                  onClick={() =>
                    setSpriteImages((current) =>
                      current.filter((item) => item.id !== image.id),
                    )
                  }
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="spriteSheetControls">
        <label>
          열 수
          <input
            type="number"
            min={1}
            value={cols}
            onChange={(event) => setCols(Number(event.target.value) || 1)}
          />
        </label>
        <label>
          셀 너비
          <input
            type="number"
            min={1}
            value={cellWidth}
            onChange={(event) => setCellWidth(Number(event.target.value) || 1)}
          />
        </label>
        <label>
          셀 높이
          <input
            type="number"
            min={1}
            value={cellHeight}
            onChange={(event) => setCellHeight(Number(event.target.value) || 1)}
          />
        </label>
      </div>
      <div className="spriteSheetActions">
        <button
          type="button"
          onClick={() => void handleExport()}
          disabled={spriteImages.length === 0}
        >
          내보내기
        </button>
        <button
          type="button"
          onClick={() => setSpriteImages([])}
          disabled={spriteImages.length === 0}
        >
          전체 삭제
        </button>
      </div>
    </section>
  );
}
