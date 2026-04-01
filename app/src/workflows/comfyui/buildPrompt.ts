import img2imgTemplate from "./img2img.json";
import txt2imgTemplate from "./txt2img.json";

function cloneTemplate(template: Record<string, unknown>): Record<string, any> {
  return JSON.parse(JSON.stringify(template)) as Record<string, any>;
}

export function buildTxt2ImgPrompt(
  prompt: string,
  width: number,
  height: number,
): Record<string, any> {
  const workflow = cloneTemplate(txt2imgTemplate as Record<string, unknown>);
  workflow["5"].inputs.width = width;
  workflow["5"].inputs.height = height;
  workflow["6"].inputs.text = prompt;
  return workflow;
}

export function buildImg2ImgPrompt(
  prompt: string,
  imageBase64: string,
  width: number,
  height: number,
): Record<string, any> {
  const workflow = cloneTemplate(img2imgTemplate as Record<string, unknown>);
  workflow["6"].inputs.text = prompt;
  workflow["8"].inputs.image = imageBase64;
  workflow["8"].inputs.width = width;
  workflow["8"].inputs.height = height;
  return workflow;
}
