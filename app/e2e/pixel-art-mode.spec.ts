import { test, expect } from "@playwright/test";

test.describe("Pixel art mode tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("pixel art mode toggle exists", async ({ page }) => {
    const toggle = page.getByTestId("pixel-art-toggle");
    await expect(toggle).toBeVisible();
  });

  test("toggling pixel art mode shows grid size dropdown", async ({ page }) => {
    const toggle = page.getByTestId("pixel-art-toggle");
    const gridSelect = page.getByTestId("grid-size-select");

    // Initially hidden
    await expect(gridSelect).not.toBeVisible();

    // Enable pixel art mode
    await toggle.check();
    await expect(gridSelect).toBeVisible();
  });

  test("grid size dropdown has 4 options (16x16, 32x32, 64x64, 128x128)", async ({
    page,
  }) => {
    const toggle = page.getByTestId("pixel-art-toggle");
    await toggle.check();

    const gridSelect = page.getByTestId("grid-size-select");
    const options = gridSelect.locator("option");
    await expect(options).toHaveCount(4);

    await expect(options.nth(0)).toHaveText("16x16");
    await expect(options.nth(1)).toHaveText("32x32");
    await expect(options.nth(2)).toHaveText("64x64");
    await expect(options.nth(3)).toHaveText("128x128");
  });

  test("grid preview appears when pixel art mode is on", async ({ page }) => {
    const toggle = page.getByTestId("pixel-art-toggle");
    const gridPreview = page.getByTestId("grid-preview");

    // Initially hidden
    await expect(gridPreview).not.toBeVisible();

    // Enable pixel art mode
    await toggle.check();
    await expect(gridPreview).toBeVisible();
  });

  test("toggling off hides the controls", async ({ page }) => {
    const toggle = page.getByTestId("pixel-art-toggle");
    const gridSelect = page.getByTestId("grid-size-select");
    const gridPreview = page.getByTestId("grid-preview");

    // Enable then disable
    await toggle.check();
    await expect(gridSelect).toBeVisible();
    await expect(gridPreview).toBeVisible();

    await toggle.uncheck();
    await expect(gridSelect).not.toBeVisible();
    await expect(gridPreview).not.toBeVisible();
  });
});
