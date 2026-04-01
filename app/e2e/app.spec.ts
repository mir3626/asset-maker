import { expect, test } from "@playwright/test";

test("page loads with title", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Asset Maker" })).toBeVisible();
});

test("prompt input and generate button state are visible", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("prompt-input")).toBeVisible();
  await expect(page.getByTestId("generate-button")).toBeVisible();
  await expect(page.getByTestId("generate-button")).toBeDisabled();
});

test("generate button enables after entering prompt", async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("prompt-input").fill("pixel art sword icon");

  await expect(page.getByTestId("generate-button")).toBeEnabled();
});

test("variation selector is visible", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("variation-selector")).toBeVisible();
});

test("notification button is visible", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("notification-button")).toBeVisible();
});
