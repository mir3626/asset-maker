# Architecture context

## 기술 스택

- **프레임워크 / 라이브러리**: React 18 + TypeScript (Vite)
- **호스팅 / 배포**: Vercel
- **데이터 저장**: Supabase (인증, 에셋 레코드, 스토리지)
- **이미지 생성**: Gemini API (기본 생성 + 픽셀아트 워크플로우)
- **워크플로우 자동화**: ComfyUI, n8n (미구현, disabled)
- **테스트**: Vitest (단위), Playwright (E2E)

## 앱 레이아웃 (3컬럼 데스크톱)

```
┌─────────────────────────────────────────────────────┐
│ Header: Asset Maker + 알림/로그인 버튼              │
├────────────┬──────────────┬─────────────────────────┤
│ Column 1   │ Column 2     │ Column 3                │
│ Controls   │ Preview      │ Output                  │
│            │              │                         │
│ - Workflow │ - Error msg  │ - PostProcessPanel      │
│ - Preset   │ - 4x1 slots │   (색상수, 출력사이즈,  │
│ - Settings │   + download │    후처리 적용, 원본/   │
│ - Model    │ - Hero image │    처리본 토글, 다운로드)│
│ - Batch    │              │ - AssetGallery          │
│ - Prompt   │              │   (뱃지: 색상수/사이즈) │
│ - Variation│              │ - SpriteSheetExport     │
│ - Ref image│              │   (드래그&드롭 조합)    │
│ - Generate │              │                         │
└────────────┴──────────────┴─────────────────────────┘
```

- 모바일 (< 1024px): 단일 컬럼 flex 레이아웃
- 데스크톱 (>= 1024px): CSS Grid `400px | 1fr | 0.6fr`

## 에셋 생성 워크플로우

1. **이미지 생성**: Column 1에서 프롬프트 입력 → Gemini API 호출 → Column 2에 결과 표시 (variationSlots)
2. **후처리**: Column 3에서 색상 수/출력 사이즈 선택 → 후처리 적용 → 에셋 갤러리에 추가
3. **스프라이트 시트**: 갤러리 에셋을 드래그&드롭 또는 "+ 추가" 버튼으로 스프라이트 시트에 조합

- 생성된 이미지는 갤러리에 자동 추가되지 않음 (Column 2에서만 확인)
- 후처리 적용 시에만 갤러리에 추가되며, 색상 수/사이즈 뱃지로 이력 식별
- "원본" 옵션으로 색상만 조절하거나 사이즈만 조절 가능

## 후처리 파이프라인 (postprocess.ts)

1. 이미지 로드 → 비율 크롭
2. 그리드 배수로 정렬 (그리드 잔상 방지)
3. area-weighted 다운스케일 (그리드 라인 제거)
4. 다운스케일된 이미지에서 팔레트 추출 (k-means)
5. 양자화 → 배경 제거(옵션) → nearest-neighbor 업스케일

## 레이어

1. **Memory layer** — AI가 읽는 컨텍스트
   - `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`
   - `.claude/skills/*`
   - `docs/context/*`

2. **Control plane** — 오케스트레이션 실행
   - `src/commands/*`
   - `src/providers/*`
   - `.vibe/config*.json`

3. **Execution / evidence layer** — 실행 기록
   - `.vibe/runs/*`
   - `docs/plans/*`
   - `docs/reports/*`

## 프로젝트 디렉터리 구조

```text
asset-maker/
├── app/                          # React 앱
│   ├── src/
│   │   ├── api/                  # API 호출 (generateImage, generateBatch, workflow adapters)
│   │   ├── components/           # UI 컴포넌트
│   │   │   ├── PostProcessPanel  # 후처리 (색상 양자화, 리사이즈, 다운로드)
│   │   │   ├── AssetGallery      # 에셋 갤러리 (뱃지, 스프라이트 추가)
│   │   │   ├── SpriteSheetExport # 스프라이트 시트 조합/내보내기
│   │   │   ├── PresetSelector    # 프리셋 선택/관리
│   │   │   ├── WorkflowSelector  # 워크플로우 선택 (Gemini/n8n/ComfyUI)
│   │   │   ├── ModelSelector     # 모델 선택
│   │   │   └── VariationSelector # 생성 이미지 수 선택
│   │   ├── data/                 # defaultPresets (8개 프리셋, 90s SRPG 스타일)
│   │   ├── hooks/                # usePresets, useWorkflowExecution
│   │   ├── types/                # Asset, Preset, Workflow 타입
│   │   ├── utils/                # postprocess, downscale, quantize, gridOverlay, spriteSheet
│   │   └── contexts/             # AuthContext (Supabase)
│   ├── e2e/                      # Playwright E2E 테스트
│   └── public/
├── docs/
│   ├── context/                  # 제품/아키텍처/규칙/QA 문서
│   ├── orchestration/            # 역할/제공자/에스컬레이션 문서
│   ├── plans/                    # Sprint 계획
│   └── reports/                  # 완료 보고서
└── .claude/                      # Claude Code 설정 (agents, skills)
```

## 설계 원칙

- 얇은 루트 메모리 — 상세 규칙은 shard로 분리
- Sprint 기반 개발 — Planner/Generator/Evaluator sub-agent 생성·소멸
- Generator(Codex)는 Bash(`codex exec`) 파이프라인으로 호출
- Sprint 실패 시 Evaluator 판정 기반 에스컬레이션
