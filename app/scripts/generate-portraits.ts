/**
 * Playwright script to generate 4 party member portrait assets
 * for dungeon-of-abyss using the asset-maker app.
 *
 * Usage: npx playwright test --config=scripts/playwright-generate.config.ts
 */
import { test } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_DIR = path.resolve(__dirname, "../../output/portraits");

const PORTRAITS = [
  {
    name: "crusader",
    prompt:
      "A crusader paladin portrait, heavy iron plate armor with scratches and dents, large red cross painted on the breastplate, strong square jaw, short cropped brown hair, intense blue eyes staring forward, flickering warm torchlight casting dramatic shadows on the left side of the face, dark stone dungeon wall behind, shoulders visible, front-facing symmetrical composition",
  },
  {
    name: "vestal",
    prompt:
      "A vestal priestess portrait, ornate white and gold ceremonial robes with embroidered sun patterns, soft serene expression with closed eyes in prayer, long flowing silver-white hair partly hidden under a delicate golden tiara, faint halo of warm divine light surrounding the head, stained glass window casting colored light in background, shoulders and clasped hands visible, front-facing",
  },
  {
    name: "highwayman",
    prompt:
      "A highwayman rogue portrait, worn brown leather duster coat with popped collar, crimson bandana tied around the neck, rugged scarred face with stubble, messy windswept black hair falling over one eye, sly half-smirk, a flintlock pistol handle visible at the shoulder holster, dim lantern-lit tavern background with wooden beams, front-facing",
  },
  {
    name: "plague_doctor",
    prompt:
      "A plague doctor portrait, iconic long curved bird-beak mask made of dark leather with glass eye lenses reflecting green light, wide-brimmed black hat, high collar dark overcoat buttoned up, one gloved hand holding a glass vial filled with bright green luminous liquid at chest level, foggy moonlit graveyard background with faint silhouettes of tombstones, front-facing",
  },
];

test("generate 4 party portraits", async ({ page }) => {
  test.setTimeout(600_000);

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  await page.goto("/", { waitUntil: "networkidle" });

  for (const portrait of PORTRAITS) {
    console.log(`\n=== Generating: ${portrait.name} ===`);

    // 1. Make sure no preset is selected (use raw settings)
    const presetSelect = page.locator('[data-testid="preset-select"]');
    await presetSelect.selectOption("");
    await page.waitForTimeout(300);

    // 2. Select output size: 128×128
    const gridSizeSelect = page.locator(
      '[data-testid="post-process-grid-size-select"]',
    );
    // The grid size select might not be visible yet (only shows after first image)
    // We'll set it after first generation

    // 3. Enter prompt
    const promptInput = page.locator('[data-testid="prompt-input"]');
    await promptInput.fill(portrait.prompt);

    // 4. Click generate
    const generateButton = page.locator('[data-testid="generate-button"]');
    await generateButton.click();

    // 5. Wait for generation
    console.log("  Waiting for image generation...");
    const errorLocator = page.locator('[data-testid="error-message"]');
    const loadingLocator = page.locator('[data-testid="loading-indicator"]');

    try {
      await loadingLocator.waitFor({ state: "visible", timeout: 5_000 });
    } catch {
      // might be too fast
    }
    await loadingLocator.waitFor({ state: "hidden", timeout: 120_000 });

    if (await errorLocator.isVisible()) {
      const errorText = await errorLocator.textContent();
      console.log(`  ERROR: ${errorText}`);
      continue;
    }

    await page
      .locator('[data-testid="generated-image"]')
      .waitFor({ state: "visible", timeout: 5_000 });
    await page.waitForTimeout(1000);
    console.log("  Image generated.");

    // 6. Configure post-processing: 128×128 grid, 32 colors
    const postGridSelect = page.locator(
      '[data-testid="post-process-grid-size-select"]',
    );
    await postGridSelect.selectOption("128x128");

    const colorSelect = page.locator('[data-testid="color-count-select"]');
    await colorSelect.selectOption("32");

    // 7. Apply post-processing
    console.log("  Applying post-processing (128×128, 32 colors)...");
    const applyButton = page.locator('[data-testid="post-process-apply"]');
    await applyButton.click();

    await page
      .locator('[data-testid="post-process-loading"]')
      .waitFor({ state: "hidden", timeout: 60_000 });
    await page.waitForTimeout(500);

    // 8. Save the processed image
    const downloadLink = page.locator('[data-testid="post-process-download"]');
    const href = await downloadLink.getAttribute("href");

    if (href?.startsWith("data:")) {
      const match = href.match(/^data:image\/\w+;base64,(.+)$/);
      if (match) {
        const buffer = Buffer.from(match[1], "base64");
        const filePath = path.join(OUTPUT_DIR, `${portrait.name}.png`);
        fs.writeFileSync(filePath, buffer);
        console.log(`  Saved: ${filePath}`);
      }
    }

    console.log(`  Done: ${portrait.name}`);
  }

  console.log(`\n=== All portraits saved to ${OUTPUT_DIR} ===`);
});
