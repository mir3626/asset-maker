import { WorkflowType, type WorkflowDefinition } from "../../types/workflow";
import type { WorkflowAdapter } from "./adapter";
import { ComfyUIAdapter } from "./comfyuiAdapter";
import { GeminiAdapter } from "./geminiAdapter";
import { N8nAdapter } from "./n8nAdapter";

export const WORKFLOW_DEFINITIONS: WorkflowDefinition[] = [
  {
    id: WorkflowType.GEMINI_DEFAULT,
    name: "Gemini 기본",
    description: "기본 Gemini 이미지 생성",
    configFields: [],
  },
  {
    id: WorkflowType.GEMINI_PIXELART,
    name: "Gemini 픽셀아트",
    description: "픽셀아트 스타일 생성용 Gemini 워크플로우",
    configFields: [],
  },
  {
    id: WorkflowType.N8N_CUSTOM,
    name: "n8n 커스텀",
    description: "n8n 웹훅으로 외부 워크플로우 실행",
    configFields: [
      {
        key: "webhookUrl",
        label: "웹훅 URL",
        type: "text",
        required: true,
        placeholder: "https://example.com/webhook/asset-maker",
      },
    ],
  },
  {
    id: WorkflowType.COMFYUI_CUSTOM,
    name: "ComfyUI 커스텀",
    description: "ComfyUI 서버에 프롬프트를 전송해 이미지 생성",
    configFields: [
      {
        key: "serverUrl",
        label: "서버 URL",
        type: "text",
        required: true,
        placeholder: "http://127.0.0.1:8188",
      },
    ],
  },
];

const geminiAdapter = new GeminiAdapter();
const n8nAdapter = new N8nAdapter();
const comfyUIAdapter = new ComfyUIAdapter();

export function getAdapterForWorkflow(type: WorkflowType): WorkflowAdapter {
  switch (type) {
    case WorkflowType.GEMINI_DEFAULT:
    case WorkflowType.GEMINI_PIXELART:
      return geminiAdapter;
    case WorkflowType.N8N_CUSTOM:
      return n8nAdapter;
    case WorkflowType.COMFYUI_CUSTOM:
      return comfyUIAdapter;
    default: {
      const exhaustiveCheck: never = type;
      throw new Error(`지원하지 않는 워크플로우입니다: ${String(exhaustiveCheck)}`);
    }
  }
}

export function getWorkflowById(id: string): WorkflowDefinition | undefined {
  return WORKFLOW_DEFINITIONS.find((workflow) => workflow.id === id);
}
