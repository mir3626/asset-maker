import { describe, expect, test } from "vitest";
import { buildImg2ImgPrompt, buildTxt2ImgPrompt } from "./buildPrompt";

describe("buildPrompt", () => {
  test("txt2img 프롬프트에 크기와 텍스트를 반영한다", () => {
    const prompt = buildTxt2ImgPrompt("성 테스트", 512, 256);

    expect(prompt["5"].inputs.width).toBe(512);
    expect(prompt["5"].inputs.height).toBe(256);
    expect(prompt["6"].inputs.text).toBe("성 테스트");
  });

  test("img2img 프롬프트에 base64와 텍스트를 반영한다", () => {
    const prompt = buildImg2ImgPrompt("이미지 테스트", "abc123", 640, 640);

    expect(prompt["8"].inputs.image).toBe("abc123");
    expect(prompt["6"].inputs.text).toBe("이미지 테스트");
  });
});
