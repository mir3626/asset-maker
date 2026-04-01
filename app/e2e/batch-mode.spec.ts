import { test, expect } from "@playwright/test";

test.describe("Batch mode tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("batch mode toggle is visible and unchecked by default", async ({ page }) => {
    const toggle = page.getByTestId("batch-mode-toggle");
    await expect(toggle).toBeVisible();
    await expect(toggle).not.toBeChecked();
  });

  test("enabling batch mode hides variation selector", async ({ page }) => {
    const toggle = page.getByTestId("batch-mode-toggle");
    const variationSelector = page.getByTestId("variation-selector");

    // Variation selector visible by default
    await expect(variationSelector).toBeVisible();

    // Enable batch mode
    await toggle.check();
    await expect(toggle).toBeChecked();

    // Variation selector should be hidden
    await expect(variationSelector).not.toBeVisible();
  });

  test("batch mode generate button shows prompt count", async ({ page }) => {
    const toggle = page.getByTestId("batch-mode-toggle");
    const generateButton = page.getByTestId("generate-button");
    const promptInput = page.getByTestId("prompt-input");

    // Enable batch mode
    await toggle.check();

    // Button should be disabled with no prompts
    await expect(generateButton).toBeDisabled();

    // Enter 4 prompts (one per line)
    await promptInput.fill(
      "dark knight portrait\nfire mage portrait\nice dragon monster\nholy paladin portrait",
    );

    // Button should show count and be enabled
    await expect(generateButton).toBeEnabled();
    await expect(generateButton).toContainText("4개 이미지 생성");
  });

  test("disabling batch mode restores single prompt mode", async ({ page }) => {
    const toggle = page.getByTestId("batch-mode-toggle");
    const promptInput = page.getByTestId("prompt-input");
    const generateButton = page.getByTestId("generate-button");
    const variationSelector = page.getByTestId("variation-selector");

    // Enable batch mode and enter prompts
    await toggle.check();
    await promptInput.fill("prompt 1\nprompt 2");
    await expect(generateButton).toContainText("2개 이미지 생성");

    // Disable batch mode
    await toggle.uncheck();

    // Variation selector should reappear
    await expect(variationSelector).toBeVisible();

    // Generate button should show single mode text (disabled since prompt is cleared in single mode)
    // In single mode, the prompt state is separate from batch prompts
    // The single prompt was empty, so button should be disabled
    await expect(generateButton).toBeDisabled();
  });
});
