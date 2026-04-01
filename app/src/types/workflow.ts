export enum WorkflowType {
  GEMINI_DEFAULT = "gemini-default",
  GEMINI_PIXELART = "gemini-pixelart",
  N8N_CUSTOM = "n8n-custom",
  COMFYUI_CUSTOM = "comfyui-custom",
}

export interface ConfigField {
  key: string;
  label: string;
  type: "text" | "number" | "select" | "password";
  required: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
}

export interface WorkflowDefinition {
  id: WorkflowType;
  name: string;
  description: string;
  configFields: ConfigField[];
}

export interface WorkflowInput {
  prompt: string;
  referenceImage?: {
    base64: string;
    mimeType: string;
  };
  config: Record<string, string>;
  model?: string;
  aspectRatio?: string;
  imageSize?: string;
}

export interface WorkflowOutput {
  imageDataUrl: string;
}

export type ExecutionStatus =
  | "idle"
  | "pending"
  | "running"
  | "success"
  | "error";
