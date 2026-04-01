import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { generateBatchImages } from "./api/generateBatch";
import {
  generateImage,
  generateMultipleImages,
  type GridOverlayData,
  type ReferenceImageData,
} from "./api/generateImage";
import { getAdapterForWorkflow, getWorkflowById } from "./api/workflow";
import "./App.css";
import { AssetGallery } from "./components/AssetGallery";
import { AuthForm } from "./components/AuthForm";
import { ModelSelector, MODEL_OPTIONS } from "./components/ModelSelector";
import { PostProcessPanel } from "./components/PostProcessPanel";
import { PresetManager } from "./components/PresetManager";
import { PresetSelector } from "./components/PresetSelector";
import {
  SpriteSheetExport,
  type SpriteSheetHandle,
} from "./components/SpriteSheetExport";
import { VariationSelector } from "./components/VariationSelector";
import { WorkflowSelector } from "./components/WorkflowSelector";
import { WorkflowSettings } from "./components/WorkflowSettings";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import usePresets from "./hooks/usePresets";
import type { Asset } from "./types/asset";
import type { Preset } from "./types/preset";
import { WorkflowType } from "./types/workflow";
import {
  extractBase64FromDataUrl,
  generateGridOverlay,
  getAspectRatioForApi,
  getCanvasSize,
} from "./utils/gridOverlay";
import {
  getNotificationPermission,
  requestNotificationPermission,
  sendNotification,
} from "./utils/notification";
import { composePrompt } from "./utils/promptComposer";

export enum GenerationStatus {
  Idle = "IDLE",
  Loading = "LOADING",
  Success = "SUCCESS",
  Error = "ERROR",
}

type GenerationResult =
  | {
      status: "success";
      dataUrl: string;
    }
  | {
      status: "error";
      error: string;
    };

function parseReferenceImage(dataUrl: string | null): ReferenceImageData | undefined {
  if (!dataUrl) {
    return undefined;
  }

  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    return undefined;
  }

  return {
    mimeType: match[1],
    base64: match[2],
  };
}

function AppContent() {
  const { user, signOut } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [referenceImageDataUrl, setReferenceImageDataUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.Idle);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState(MODEL_OPTIONS[0].id);
  const [selectedWorkflow, setSelectedWorkflow] = useState(
    WorkflowType.GEMINI_DEFAULT,
  );
  const [workflowConfig, setWorkflowConfig] = useState<Record<string, string>>(
    {},
  );
  const [assets, setAssets] = useState<Asset[]>([]);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [showPresetManager, setShowPresetManager] = useState(false);
  const [activePreset, setActivePreset] = useState<Preset | null>(null);
  const [gridDimensions, setGridDimensions] = useState({ width: 64, height: 64 });
  const [variationCount, setVariationCount] = useState(1);
  const [variationSlots, setVariationSlots] = useState<(string | null)[]>([null]);
  const [batchMode, setBatchMode] = useState(false);
  const [batchPrompts, setBatchPrompts] = useState("");
  const [spriteHandle, setSpriteHandle] = useState<SpriteSheetHandle | null>(null);
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermission>(getNotificationPermission());
  const {
    presets,
    selectedPreset,
    selectPreset,
    clearPreset,
    addPreset,
    editPreset,
    removePreset,
    copyPreset,
  } = usePresets(user?.id ?? null);

  const selectedWorkflowDefinition = useMemo(
    () =>
      getWorkflowById(selectedWorkflow) ??
      getWorkflowById(WorkflowType.GEMINI_DEFAULT)!,
    [selectedWorkflow],
  );

  useEffect(() => {
    setActivePreset(selectedPreset);
  }, [selectedPreset]);

  useEffect(() => {
    setVariationSlots((current) =>
      Array.from({ length: variationCount }, (_, index) => current[index] ?? null),
    );
  }, [variationCount]);

  const batchLines = batchMode
    ? batchPrompts.split("\n").map((line) => line.trim()).filter(Boolean)
    : [];

  const handleSpriteRef = useCallback(
    (handle: SpriteSheetHandle | null) => setSpriteHandle(handle),
    [],
  );

  const handleWorkflowChange = (workflow: WorkflowType) => {
    setSelectedWorkflow(workflow);
    setWorkflowConfig({});
  };

  const handleWorkflowConfigChange = (key: string, value: string) => {
    setWorkflowConfig((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handlePresetSelect = (preset: Preset | null) => {
    if (!preset) {
      clearPreset();
      setActivePreset(null);
      setGridDimensions({ width: 64, height: 64 });
      return;
    }

    selectPreset(preset.id);
    setActivePreset(preset);
    setGridDimensions({
      width: preset.gridWidth,
      height: preset.gridHeight,
    });
  };

  const handleReferenceImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      setReferenceImageDataUrl(null);
      return;
    }

    const nextDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
          return;
        }

        reject(new Error("Failed to read image file."));
      };

      reader.onerror = () => {
        reject(reader.error ?? new Error("Failed to read image file."));
      };

      reader.readAsDataURL(file);
    });

    setReferenceImageDataUrl(nextDataUrl);
  };

  const handleGenerate = async () => {
    try {
      if (batchMode) {
        const lines = batchPrompts.split("\n").map((line) => line.trim()).filter(Boolean);
        if (lines.length === 0) {
          return;
        }

        setStatus(GenerationStatus.Loading);
        setErrorMessage(null);
        setVariationSlots(Array.from({ length: lines.length }, () => null));

        const composedPrompts = lines.map((line) =>
          composePrompt(
            line,
            selectedWorkflow === WorkflowType.GEMINI_PIXELART,
            gridDimensions.width,
            gridDimensions.height,
            activePreset ?? undefined,
          ),
        );

        const referenceImage = parseReferenceImage(referenceImageDataUrl);
        const apiAspectRatio = getAspectRatioForApi(
          gridDimensions.width,
          gridDimensions.height,
        );
        let gridOverlay: GridOverlayData | undefined;

        if (selectedWorkflow === WorkflowType.GEMINI_PIXELART) {
          const canvasSize = getCanvasSize(gridDimensions);
          const overlayDataUrl = generateGridOverlay(
            canvasSize.width,
            canvasSize.height,
            gridDimensions,
          );
          gridOverlay = {
            base64: extractBase64FromDataUrl(overlayDataUrl),
            mimeType: "image/png",
          };
        }

        const results = await generateBatchImages(
          composedPrompts,
          {
            model: selectedModel,
            referenceImage,
            gridOverlay,
            aspectRatio: apiAspectRatio,
            imageSize: "1K",
          },
          (index, result) => {
            if (result.status === "success" && result.dataUrl) {
              setVariationSlots((prev) => {
                const next = [...prev];
                next[index] = result.dataUrl ?? null;
                return next;
              });
              setImageUrl((current) => current ?? result.dataUrl ?? null);
            }
          },
        );

        const totalSuccess = results.filter((result) => result.status === "success").length;
        if (totalSuccess > 0) {
          const firstSuccess = results.find(
            (result) => result.status === "success" && result.dataUrl,
          );
          if (firstSuccess?.dataUrl) {
            setImageUrl(firstSuccess.dataUrl);
          }
          setStatus(GenerationStatus.Success);
          sendNotification("Batch complete", {
            body: `${totalSuccess}/${lines.length} images ready.`,
          });
        } else {
          throw new Error("모든 이미지 생성에 실패했습니다.");
        }
        return;
      }

      setStatus(GenerationStatus.Loading);
      setErrorMessage(null);
      setVariationSlots(Array.from({ length: variationCount }, () => null));

      const composedPrompt = composePrompt(
        prompt,
        selectedWorkflow === WorkflowType.GEMINI_PIXELART,
        gridDimensions.width,
        gridDimensions.height,
        activePreset ?? undefined,
      );
      const referenceImage = parseReferenceImage(referenceImageDataUrl);
      const apiAspectRatio = getAspectRatioForApi(
        gridDimensions.width,
        gridDimensions.height,
      );
      let gridOverlay: GridOverlayData | undefined;

      if (selectedWorkflow === WorkflowType.GEMINI_PIXELART) {
        const canvasSize = getCanvasSize(gridDimensions);
        const overlayDataUrl = generateGridOverlay(
          canvasSize.width,
          canvasSize.height,
          gridDimensions,
        );

        gridOverlay = {
          base64: extractBase64FromDataUrl(overlayDataUrl),
          mimeType: "image/png",
        };
      }

      let results: GenerationResult[];

      if (
        selectedWorkflow === WorkflowType.GEMINI_DEFAULT ||
        selectedWorkflow === WorkflowType.GEMINI_PIXELART
      ) {
        if (variationCount > 1) {
          const variations = await generateMultipleImages(composedPrompt, variationCount, {
            model: selectedModel,
            referenceImage,
            gridOverlay,
            aspectRatio: apiAspectRatio,
            imageSize: "1K",
          });

          results = variations.map((variation) =>
            variation.status === "success" && variation.dataUrl
              ? { status: "success", dataUrl: variation.dataUrl }
              : {
                  status: "error",
                  error: variation.error ?? "이미지 생성 중 오류가 발생했습니다.",
                },
          );
        } else {
          results = [
            {
              status: "success",
              dataUrl: await generateImage(composedPrompt, {
                model: selectedModel,
                referenceImage,
                gridOverlay,
                aspectRatio: apiAspectRatio,
                imageSize: "1K",
              }),
            },
          ];
        }
      } else {
        results = await Promise.all(
          Array.from({ length: variationCount }, async () => {
            try {
              const result = await getAdapterForWorkflow(selectedWorkflow).execute({
                prompt: composedPrompt,
                config: workflowConfig,
                model: selectedModel,
                referenceImage,
                aspectRatio: apiAspectRatio,
                imageSize: "1K",
              });

              return {
                status: "success",
                dataUrl: result.imageDataUrl,
              } satisfies GenerationResult;
            } catch (error) {
              return {
                status: "error",
                error:
                  error instanceof Error ? error.message : "이미지 생성 중 오류가 발생했습니다.",
              } satisfies GenerationResult;
            }
          }),
        );
      }

      const successfulImages = results
        .filter(
          (result): result is Extract<GenerationResult, { status: "success" }> =>
            result.status === "success",
        )
        .map((result) => result.dataUrl);

      if (successfulImages.length === 0) {
        throw new Error(
          results.find((result) => result.status === "error")?.error ??
            "이미지 생성 중 오류가 발생했습니다.",
        );
      }

      setVariationSlots(
        Array.from({ length: variationCount }, (_, index) => successfulImages[index] ?? null),
      );
      setImageUrl(successfulImages[0]);

      setStatus(GenerationStatus.Success);
      sendNotification("Generation complete", {
        body: `${successfulImages.length} image${successfulImages.length > 1 ? "s" : ""} ready.`,
      });
    } catch (error) {
      const nextErrorMessage =
        error instanceof Error ? error.message : "이미지 생성 중 오류가 발생했습니다.";

      setErrorMessage(nextErrorMessage);
      setImageUrl(null);
      setStatus(GenerationStatus.Error);
      sendNotification("Generation failed", {
        body: nextErrorMessage,
      });
    }
  };

  return (
    <main className="app">
      <div className="app-header">
        <h1>
          <span className="logoMark">+</span> Asset Maker
        </h1>
        <div className="appHeaderActions">
          <button
            type="button"
            data-testid="notification-button"
            onClick={async () => {
              const permission = await requestNotificationPermission();
              setNotificationPermission(permission);
            }}
          >
            {notificationPermission === "granted"
              ? "알림 사용 중"
              : "알림 권한 요청"}
          </button>
          <button
            type="button"
            data-testid="auth-button"
            onClick={() => {
              if (user) {
                void signOut();
                return;
              }

              setShowAuthForm(true);
            }}
          >
            {user ? "로그아웃" : "로그인"}
          </button>
        </div>
      </div>

      <div className="appBody">
        <aside className="appControls">
          <WorkflowSelector
            selectedWorkflow={selectedWorkflow}
            onWorkflowChange={handleWorkflowChange}
          />
          <PresetSelector
            presets={presets}
            selectedId={activePreset?.id ?? null}
            onSelect={handlePresetSelect}
            onManageClick={() => setShowPresetManager(true)}
          />
          <WorkflowSettings
            workflow={selectedWorkflowDefinition}
            config={workflowConfig}
            onConfigChange={handleWorkflowConfigChange}
          />
          <ModelSelector
            selectedModel={selectedModel}
            onModelChange={setSelectedModel}
          />

          <label className="batchToggle">
            <input
              type="checkbox"
              data-testid="batch-mode-toggle"
              checked={batchMode}
              onChange={(event) => setBatchMode(event.target.checked)}
            />
            Batch mode
          </label>

          <textarea
            data-testid="prompt-input"
            value={batchMode ? batchPrompts : prompt}
            onChange={(event) => {
              if (batchMode) {
                setBatchPrompts(event.target.value);
                return;
              }

              setPrompt(event.target.value);
            }}
            placeholder={
              batchMode
                ? "프롬프트를 줄 단위로 입력하세요. (한 줄에 하나의 이미지)"
                : "생성할 에셋 설명을 입력하세요."
            }
          />

          {!batchMode && (
            <VariationSelector
              count={variationCount}
              onCountChange={setVariationCount}
            />
          )}

          <label className="referenceUpload" htmlFor="reference-image-upload">
            <span>참고 이미지</span>
            <input
              id="reference-image-upload"
              data-testid="reference-image-input"
              type="file"
              accept="image/*"
              onChange={(event) => {
                void handleReferenceImageChange(event);
              }}
            />
          </label>
          {referenceImageDataUrl ? (
            <img
              className="referencePreview"
              data-testid="reference-image-preview"
              src={referenceImageDataUrl}
              alt="Reference preview"
            />
          ) : null}

          <button
            type="button"
            data-testid="generate-button"
            disabled={
              batchMode
                ? batchLines.length === 0 || status === GenerationStatus.Loading
                : !prompt.trim() || status === GenerationStatus.Loading
            }
            onClick={() => void handleGenerate()}
          >
            {status === GenerationStatus.Loading
              ? <span className="spinner" />
              : batchMode
                ? `✦ ${batchLines.length}개 이미지 생성`
                : "✦ 이미지 생성"}
          </button>
        </aside>

        <section className="appPreview">
          {status === GenerationStatus.Error && errorMessage ? (
            <div data-testid="error-message">오류: {errorMessage}</div>
          ) : null}

          <div className="previewSlotStrip" aria-label="Generated variations">
            {variationSlots.map((slot, index) => (
              <button
                key={`variation-slot-${index}`}
                type="button"
                className={
                  slot
                    ? `previewSlotThumb${slot === imageUrl ? " isSelected" : ""}`
                    : "previewSlotThumb isEmpty"
                }
                onClick={() => {
                  if (slot) {
                    setImageUrl(slot);
                  }
                }}
                aria-label={`Variation slot ${index + 1}`}
                disabled={!slot}
              >
                {slot ? (
                  <>
                    <img src={slot} alt={`Variation ${index + 1}`} />
                    <a
                      className="previewSlotDownload"
                      href={slot}
                      download={`variation-${index + 1}.png`}
                      onClick={(e) => e.stopPropagation()}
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
                  </>
                ) : (
                  <span className="previewSlotEmpty">{index + 1}</span>
                )}
              </button>
            ))}
          </div>

          <div className="previewHeroWrap">
            {imageUrl ? (
              <div className="previewHero">
                <img
                  data-testid="generated-image"
                  src={imageUrl}
                  alt="생성된 에셋"
                />
              </div>
            ) : (
              <div className="previewEmptyState">
                이미지를 생성하면 여기에 미리보기가 표시됩니다.
              </div>
            )}
          </div>
        </section>

        <div className="appOutput">
          {imageUrl ? (
            <PostProcessPanel
              originalImageSrc={imageUrl}
              gridWidth={gridDimensions.width}
              gridHeight={gridDimensions.height}
              onAssetReady={() => {}}
              onAddToGallery={(dataUrl, colorCount, gridSize) => {
                const asset: Asset = {
                  id: crypto.randomUUID(),
                  dataUrl,
                  prompt: `후처리 (${colorCount}색, ${gridSize})`,
                  timestamp: Date.now(),
                  colorCount,
                  gridSize,
                };

                setAssets((current) => [asset, ...current]);
              }}
              presetColorCount={activePreset?.colorCount}
              presetPalette={activePreset?.palette}
              autoRemoveBg={activePreset?.autoRemoveBg}
              outputWidth={activePreset?.outputWidth}
              outputHeight={activePreset?.outputHeight}
            />
          ) : null}

          <AssetGallery
            assets={assets}
            onDelete={(id) =>
              setAssets((current) => current.filter((asset) => asset.id !== id))
            }
            onSelect={(asset) => setImageUrl(asset.dataUrl)}
            onAddToSprite={
              spriteHandle
                ? (asset) => spriteHandle.addImage(asset.dataUrl, asset.id)
                : undefined
            }
          />
          <SpriteSheetExport handleRef={handleSpriteRef} />
        </div>
      </div>

      <PresetManager
        isOpen={showPresetManager}
        onClose={() => setShowPresetManager(false)}
        presets={presets}
        onDelete={removePreset}
        onDuplicate={(id) => {
          void copyPreset(id);
        }}
        onCreate={(data) => {
          void addPreset(data);
        }}
        onEdit={(id, data) => {
          void editPreset(id, data);
        }}
      />

      {showAuthForm ? <AuthForm onClose={() => setShowAuthForm(false)} /> : null}
    </main>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
