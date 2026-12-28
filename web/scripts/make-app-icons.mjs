// Draws every size of the app's icon from scripts/app-icon/icon.svg, and the small one for older browsers' tabs from
// public/favicon.svg. Run `npm run make:icons` after changing either drawing. AppLogo.svelte has the same drawing for
// inside the app, so change it there too.
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const publicFolder = join(here, "..", "public");
const drawing = (file) =>
  `data:image/svg+xml;base64,${readFileSync(file).toString("base64")}`;
const icon = drawing(join(here, "app-icon", "icon.svg"));
const tab = drawing(join(publicFolder, "favicon.svg"));

// Phones cut the corners off the square ones themselves, so only the ones shown as they are have round corners.
const sizes = [
  { name: "icon-192.png", size: 192, art: icon, round: true },
  { name: "icon-512.png", size: 512, art: icon, round: true },
  { name: "icon-maskable-512.png", size: 512, art: icon, round: false },
  { name: "apple-touch-icon.png", size: 180, art: icon, round: false },
  { name: "favicon-48.png", size: 48, art: tab, round: false },
];

const browser = await chromium.launch();
const page = await browser.newPage();

for (const { name, size, art, round } of sizes) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}img{display:block;width:100vw;height:100vh;border-radius:${round ? "22%" : "0"}}</style><img src="${art}" alt="">`,
  );
  await page.locator("img").evaluate((image) => image.decode());
  await page.screenshot({
    path: join(publicFolder, name),
    omitBackground: true,
  });
}

await browser.close();
