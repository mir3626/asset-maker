import { test, expect } from "@playwright/test";

test.describe("Workflow selection tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("workflow selector is visible with 4 options", async ({ page }) => {
    const selector = page.getByTestId("workflow-selector");
    await expect(selector).toBeVisible();

    const options = selector.locator("button.workflowOption");
    await expect(options).toHaveCount(4);
  });

  test('default workflow is "기본 생성"', async ({ page }) => {
    const defaultOption = page.getByTestId("workflow-option-gemini-default");
    await expect(defaultOption).toHaveClass(/workflowOptionSelected/);
  });

  test('selecting "픽셀아트 생성" enables pixel art mode', async ({ page }) => {
    const pixelArtToggle = page.getByTestId("pixel-art-toggle");

    // Initially unchecked
    await expect(pixelArtToggle).not.toBeChecked();

    // Click pixel art workflow
    const pixelArtOption = page.getByTestId("workflow-option-gemini-pixelart");
    await pixelArtOption.click();

    // Pixel art mode should now be enabled
    await expect(pixelArtToggle).toBeChecked();
  });

  test("workflow settings toggle exists", async ({ page }) => {
    // Select an external workflow to make settings toggle appear
    const n8nOption = page.getByTestId("workflow-option-n8n-custom");
    await n8nOption.click();

    const settingsToggle = page.getByTestId("workflow-settings-toggle");
    await expect(settingsToggle).toBeVisible();
  });
});
