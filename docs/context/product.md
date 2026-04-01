# Product context

이 저장소는 **Asset Maker** — 유니티 모바일 게임 개발을 위한 AI 기반 에셋 자동 생성 프로젝트

사용자의 요청(프롬프트 또는 레퍼런스 이미지)에 따라 유니티 모바일 게임에 바로 사용할 수 있는 퀄리티의 에셋을 자동화하여 생성한다.

## 성공 기준

- **prompt-to-asset**: 사용자 프롬프트 기반으로 게임용 이미지 에셋 생성
- **reference-image-to-asset**: 레퍼런스 이미지 업로드 기반으로 에셋 생성
- **후처리 파이프라인**: 색상 양자화, 그리드 제거, 리사이즈를 통해 픽셀아트 에셋 품질 보장
- **배치 모드**: 여러 프롬프트를 한 번에 처리하여 대량 에셋 생성
- **"원본" 옵션**: 색상만 조절하거나 사이즈만 조절하는 선택적 후처리 지원
- 여러 AI 에이전트의 비동기/동기 작업을 구분하여 워크플로우 자동화 (ComfyUI, n8n — 추후 구현)
- 사용자 요청 → 미리 구축한 워크플로우 → 바로 사용 가능한 퀄리티의 이미지 에셋 제공
- 이미지 생성은 Gemini API 기반 (기본 생성 + 픽셀아트 워크플로우)
- 추후 배경음악/효과음 생성 기능 확장 가능한 구조
- 추후 안드레 카파시의 autoresearch 기반 로컬 LLM 에셋 생성으로 전환 가능

## 플랫폼

- 웹
- 모바일웹

## 참고 자료

- [DC갤러리 - 이미지 생성 워크플로우 참고](https://gall.dcinside.com/mgallery/board/view/?id=thesingularity&no=1057657)
- [karpathy/autoresearch](https://github.com/karpathy/autoresearch) — 추후 로컬 LLM 전환 시 참고
- [kornblume936/nanobananapixelhelper](https://github.com/kornblume936/nanobananapixelhelper/tree/main) — Nano/Banana 픽셀 헬퍼 참고
- [HSDHCdev/ComfyUI-AI-Pixel-Art-Enhancer](https://github.com/HSDHCdev/ComfyUI-AI-Pixel-Art-Enhancer) — ComfyUI 픽셀아트 향상 워크플로우 참고
