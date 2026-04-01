# Sprint: Spec 미구현 기능 추가

**Date**: 2026-03-31
**Status**: PASS
**Generator**: Codex CLI (gpt-5.4) via `codex exec --sandbox workspace-write --full-auto`
**Specs**: `docs/specs/preset-system-design.md`, `docs/specs/dungeon-of-abyss-asset-spec.md`

## 구현 내용

### Feature 1: autoRemoveBg (배경 자동 제거)

프리셋에 `autoRemoveBg: true` 설정 시 후처리 파이프라인에서 배경을 자동 제거.

| 파일 | 변경 |
|------|------|
| `src/utils/removeBackground.ts` | 신규 — 테두리 픽셀에서 최빈 색상 감지, 허용 오차(squared distance < 900) 내 픽셀을 투명 처리 |
| `src/utils/postprocess.ts` | `autoRemoveBg` 파라미터 추가, 양자화 후 조건부 실행 |
| `src/components/PostProcessPanel.tsx` | `autoRemoveBg` prop 추가, 파이프라인에 전달 |
| `src/App.tsx` | `activePreset?.autoRemoveBg` → PostProcessPanel에 전달 |
| `src/utils/removeBackground.test.ts` | 신규 — 3개 테스트 |

### Feature 2: localStorage → Supabase 마이그레이션

로그인 시 localStorage에 저장된 프리셋을 Supabase로 자동 마이그레이션.

| 파일 | 변경 |
|------|------|
| `src/hooks/usePresets.ts` | userId 변경 시 localStorage 프리셋을 Supabase에 업로드 후 localStorage 클리어 |
| `src/hooks/usePresets.migration.test.ts` | 신규 — 마이그레이션 테스트 1개 |

## 검증

- `tsc --noEmit`: 0 errors
- `vitest run`: 97/97 pass (+4 new tests)
- `npm run build`: success

## Spec 완료 현황

preset-system-design.md Implementation Checklist 전항목 구현 완료.
