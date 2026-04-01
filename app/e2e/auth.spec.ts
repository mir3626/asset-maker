import { test, expect } from "@playwright/test";

test.describe("Auth UI tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("login button is visible in header", async ({ page }) => {
    const loginButton = page.getByTestId("login-button");
    await expect(loginButton).toBeVisible();
    await expect(loginButton).toHaveText("로그인");
  });

  test("clicking login shows auth form", async ({ page }) => {
    const loginButton = page.getByTestId("login-button");
    await loginButton.click();

    const authModal = page.getByTestId("auth-modal");
    await expect(authModal).toBeVisible();
  });

  test("auth form has email and password inputs", async ({ page }) => {
    const loginButton = page.getByTestId("login-button");
    await loginButton.click();

    const emailInput = page.getByTestId("auth-email");
    const passwordInput = page.getByTestId("auth-password");

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();

    // Verify input types
    await expect(emailInput).toHaveAttribute("type", "email");
    await expect(passwordInput).toHaveAttribute("type", "password");
  });

  test("auth form can toggle between login and signup", async ({ page }) => {
    const loginButton = page.getByTestId("login-button");
    await loginButton.click();

    // Initially in login mode
    const submitButton = page.getByTestId("auth-submit");
    await expect(submitButton).toHaveText("로그인");

    // Toggle to signup
    const toggleButton = page.getByTestId("auth-toggle");
    await expect(toggleButton).toContainText("회원가입");
    await toggleButton.click();

    // Now in signup mode
    await expect(submitButton).toHaveText("회원가입");

    // Toggle back to login
    await expect(toggleButton).toContainText("로그인");
    await toggleButton.click();
    await expect(submitButton).toHaveText("로그인");
  });
});
