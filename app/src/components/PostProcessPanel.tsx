import { useEffect, useMemo, useRef, useState } from "react";
import { GRID_PRESET_OPTIONS } from "../utils/gridOverlay";
import { runPostProcessPipeline } from "../utils/postprocess";
import { ColorCount, COLOR_COUNT_OPTIONS } from "../utils/quantize";
import "./PostProcessPanel.css";

interface ProcessedAsset {
  dataUrl: string;
  palette: string[];
  outputDataUrl?: string;
}

interface PostProcessPanelProps {
  originalImageSrc: string;
  gridWidth: number;
  gridHeight: number;
  onAssetReady?: (dataUrl: string) => void;
  onAddToGallery?: (dataUrl: string, colorCount: number, gridSize: string) => void;
  presetColorCount?: number;
  presetPalette?: string[];
  autoRemoveBg?: boolean;
  outputWidth?: number;
  outputHeight?: number;
}

export function PostProcessPanel({
  originalImageSrc,
  gridWidth,
  gridHeight,
  onAssetReady,
  onAddToGallery,
  presetColorCount,
  presetPalette,
  autoRemoveBg,
  outputWidth,
  outputHeight,
}: PostProcessPanelProps) {
  const [colorCount, setColorCount] = useState<number>(
    presetColorCount ?? ColorCount.COLORS_32,
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [processed, setProcessed] = useState<ProcessedAsset | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState("");
  const [savedOriginal, setSavedOriginal] = useState(originalImageSrc);
  const [selectedGridWidth, setSelectedGridWidth] = useState(gridWidth);
  const [selectedGridHeight, setSelectedGridHeight] = useState(gridHeight);
  const prevOriginalRef = useRef(originalImageSrc);

  useEffect(() => {
    if (presetColorCount !== undefined) {
      setColorCount(presetColorCount);
    }
  }, [presetColorCount]);

  useEffect(() => {
    setSelectedGridWidth(gridWidth);
    setSelectedGridHeight(gridHeight);
  }, [gridWidth, gridHeight]);

  useEffect(() => {
    if (prevOriginalRef.current === originalImageSrc) {
      return;
    }
    prevOriginalRef.current = originalImageSrc;
    setSavedOriginal(originalImageSrc);
    setProcessed(null);
    setShowOriginal(false);
  }, [originalImageSrc]);

  const displayImageSrc = showOriginal
    ? savedOriginal
    : processed?.dataUrl ?? originalImageSrc;
  const displayPalette = processed?.palette ?? presetPalette ?? [];
  const downloadHref = processed?.outputDataUrl ?? processed?.dataUrl ?? savedOriginal;
  const selectedGridPreset = `${selectedGridWidth}x${selectedGridHeight}`;

  const paletteSummary = useMemo(
    () => displayPalette.join(", "),
    [displayPalette],
  );

  const handleApply = async () => {
    setIsProcessing(true);
    setCopyFeedback("");

    try {
      const effectivePalette =
        presetPalette?.length && presetPalette.length === colorCount
          ? presetPalette
          : undefined;

      const nextProcessed = await runPostProcessPipeline(
        savedOriginal,
        selectedGridWidth,
        selectedGridHeight,
        colorCount,
        effectivePalette,
        autoRemoveBg,
        outputWidth,
        outputHeight,
      );

      const nextAsset = {
        dataUrl: nextProcessed.processedDataUrl,
        palette: nextProcessed.palette,
        outputDataUrl: nextProcessed.outputDataUrl,
      };

      setProcessed(nextAsset);
      onAssetReady?.(nextAsset.dataUrl);
      onAddToGallery?.(
        nextAsset.dataUrl,
        colorCount,
        `${selectedGridWidth}x${selectedGridHeight}`,
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async (color: string) => {
    if (!navigator.clipboard) {
      setCopyFeedback("클립보드를 사용할 수 없습니다.");
      return;
    }

    await navigator.clipboard.writeText(color);
    setCopyFeedback(`${color} copied`);
  };

  return (
    <section className="postProcessPanel">
      <div className="postProcessPanelControls">
        <label>
          색상 수
          <select
            data-testid="color-count-select"
            value={colorCount}
            onChange={(event) => setColorCount(Number(event.target.value))}
            disabled={false}
          >
            {COLOR_COUNT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          출력 사이즈
          <select
            data-testid="post-process-grid-size-select"
            value={selectedGridPreset}
            onChange={(event) => {
              const [nextWidth, nextHeight] = event.target.value
                .split("x")
                .map((value) => Number(value));
              setSelectedGridWidth(nextWidth);
              setSelectedGridHeight(nextHeight);
            }}
          >
            {GRID_PRESET_OPTIONS.map((option) => {
              const value = `${option.dims.width}x${option.dims.height}`;

              return (
                <option key={value} value={value}>
                  {option.label}
                </option>
              );
            })}
          </select>
        </label>
        <button
          type="button"
          data-testid="post-process-apply"
          onClick={handleApply}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <span className="spinner" />
          ) : (
            "후처리 적용"
          )}
        </button>
        <div className="postProcessActionRow">
          <button
            type="button"
            data-testid="post-process-toggle"
            onClick={() => setShowOriginal((current) => !current)}
          >
            {showOriginal ? "처리본 보기" : "원본 보기"}
          </button>
          <a
            className="postProcessDownloadLink"
            data-testid="post-process-download"
            href={downloadHref}
            download="pixel-asset.png"
            onClick={() => setShowOriginal(false)}
            aria-label="다운로드"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </a>
        </div>
      </div>

      <div className="postProcessPreview">
        <img src={displayImageSrc} alt="후처리 미리보기" />
        <div className="postProcessFeedback">{copyFeedback}</div>
      </div>

      <section
        className="paletteSection"
        data-testid="palette-section"
        aria-label="팔레트"
      >
        <strong>색상 팔레트</strong>
        <div className="paletteSwatches" aria-label={paletteSummary}>
          {displayPalette.map((color) => (
            <button
              key={color}
              type="button"
              className="paletteSwatch"
              style={{ backgroundColor: color }}
              aria-label={color}
              onClick={() => void handleCopy(color)}
            />
          ))}
        </div>
      </section>
    </section>
  );
}
