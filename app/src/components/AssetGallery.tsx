import type { DragEvent } from "react";
import { useEffect } from "react";
import type { Asset } from "../types/asset";
import { registerAsset, unregisterAsset } from "../utils/assetTransfer";
import "./AssetGallery.css";

interface AssetGalleryProps {
  assets: Asset[];
  onDelete?: (id: string) => void;
  onSelect?: (asset: Asset) => void;
  onAddToSprite?: (asset: Asset) => void;
}

export function AssetGallery({
  assets,
  onDelete,
  onSelect,
  onAddToSprite,
}: AssetGalleryProps) {
  useEffect(() => {
    assets.forEach((asset) => {
      registerAsset(asset.id, asset.dataUrl);
    });

    return () => {
      assets.forEach((asset) => {
        unregisterAsset(asset.id);
      });
    };
  }, [assets]);

  const handleDragStart = (
    event: DragEvent<HTMLButtonElement>,
    asset: Asset,
  ) => {
    event.dataTransfer.setData("application/x-asset-id", asset.id);
    event.dataTransfer.setData("text/plain", asset.id);
  };

  return (
    <section className="assetGallery" data-testid="asset-gallery">
      <h2>▦ 에셋 갤러리</h2>
      {assets.length === 0 ? (
        <p className="assetGalleryEmpty">아직 생성된 에셋이 없습니다</p>
      ) : (
        <div className="assetGalleryGrid">
          {assets.map((asset) => (
            <article key={asset.id} className="assetThumbnailCard">
              <button
                type="button"
                className="assetThumbnailButton"
                data-testid="asset-thumbnail"
                draggable={true}
                onClick={() => onSelect?.(asset)}
                onDragStart={(event) => handleDragStart(event, asset)}
              >
                <img src={asset.dataUrl} alt={asset.prompt || "생성된 에셋"} />
                {asset.colorCount || asset.gridSize ? (
                  <div className="assetBadges">
                    {asset.colorCount ? (
                      <span className="assetBadge assetBadgeColor">{asset.colorCount}색</span>
                    ) : null}
                    {asset.gridSize ? (
                      <span className="assetBadge assetBadgeSize">{asset.gridSize}</span>
                    ) : null}
                  </div>
                ) : null}
              </button>
              <div className="assetCardActions">
                {onAddToSprite ? (
                  <button
                    type="button"
                    className="assetSpriteButton"
                    aria-label="추가"
                    onClick={() => onAddToSprite(asset)}
                  >
                    + 추가
                  </button>
                ) : null}
                <button
                  type="button"
                  className="assetDeleteButton"
                  aria-label={`${asset.prompt || "에셋"} 삭제`}
                  onClick={() => onDelete?.(asset.id)}
                >
                  × 삭제
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
