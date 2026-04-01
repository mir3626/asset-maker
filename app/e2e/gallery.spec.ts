import { test, expect } from "@playwright/test";

test.describe("Gallery tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("gallery section exists with empty state message", async ({ page }) => {
    const emptyGallery = page.getByTestId("gallery-empty");
    await expect(emptyGallery).toBeVisible();
    await expect(emptyGallery).toContainText("생성된 에셋이 갤러리에 표시됩니다");
  });

  test("sprite sheet export section is hidden when gallery is empty", async ({
    page,
  }) => {
    const spriteSheet = page.getByTestId("sprite-sheet-export");
    await expect(spriteSheet).not.toBeVisible();
  });
});
