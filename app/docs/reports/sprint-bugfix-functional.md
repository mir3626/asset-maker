# Sprint: Functional Bug Fixes

**Date**: 2026-03-30
**Status**: PASS

## Fixes

| Bug | Root Cause | Fix |
|-----|-----------|-----|
| PostProcessPanel toggle not working | `onAssetReady` overwrites parent's `imageUrl` which feeds back as `originalImageSrc` — toggle shows same image for both states | Store true original in `savedOriginal` local state; toggle uses `savedOriginal` vs `processed.dataUrl` |
| Only 32x32 post-process size | No size selector UI; hardcoded grid dimensions | Added "출력 사이즈" dropdown using `GRID_PRESET_OPTIONS` with local state |
| Drag & drop broken | Full base64 dataUrl in `dataTransfer.setData("text/plain")` — too large | Created `assetTransfer.ts` module (Map<id, dataUrl>); drag passes only asset ID; drop looks up via `getAsset()` |
| Sprite sheet blank | `composeSpriteSheet` uses sync `new Image()` + immediate `drawImage` before load | Made async with `loadImage()` Promise helper + `Promise.all` before drawing |

## Evaluation

- `tsc --noEmit`: 0 errors
- `vitest run`: 93/93 pass
- `npm run build`: success

## Files changed

- `src/components/PostProcessPanel.tsx` — savedOriginal state, grid size selector
- `src/utils/spriteSheet.ts` — async image loading
- `src/utils/assetTransfer.ts` — new module for drag ID registry
- `src/components/AssetGallery.tsx` — register/unregister assets, drag by ID, icons restored
- `src/components/SpriteSheetExport.tsx` — drop handler uses getAsset() lookup
- `src/components/AssetGallery.test.tsx` — updated empty message assertion
