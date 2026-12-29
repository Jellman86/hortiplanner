// Draws docs/images/social-preview.png (1280 by 640) from web/scripts/social-preview.html.
// Run `npm --prefix web run make:social-preview` after changing the HTML or the desktop picture.
import { chromium } from "@playwright/test";
import { statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoDir = resolve(here, "..", "..");
const source = resolve(here, "social-preview.html");
const target = resolve(repoDir, "docs", "images", "social-preview.png");

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 640 },
    deviceScaleFactor: 1,
  });
  await page.goto(pathToFileURL(source).href, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => img.decode().catch(() => {})),
    );
  });
  await page.screenshot({ path: target, type: "png" });
} finally {
  await browser.close();
}

const bytes = statSync(target).size;
console.log(
  `Saved ${target} (${Math.round(bytes / 1024)} KB, ${bytes} bytes).`,
);
if (bytes >= 1024 * 1024) {
  throw new Error(`social-preview.png is ${bytes} bytes, over the 1 MB limit.`);
}
