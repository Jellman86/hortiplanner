import { appendFileSync, mkdirSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

// The WCAG 2.2 AA rules, checked on a screen as it stands, in light and then in dark.
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// A11Y_REPORT=1 writes every problem to test-results/accessibility.jsonl and carries on, so one run lists them all.
const reportOnly = !!process.env.A11Y_REPORT;

export async function expectAccessible(page: Page, screen: string) {
  const before = await page.evaluate(
    () => document.documentElement.dataset.theme ?? null,
  );
  const viewport = page.viewportSize();
  // Colours mustn't be caught halfway through changing theme. The finishing bar is checked where it rests, or a button
  // the page happens to have scrolled half behind it would count as too small.
  await page.evaluate(() => {
    const still = document.createElement("style");
    still.id = "a11y-still";
    still.textContent =
      "*, *::before, *::after { transition: none !important; animation: none !important; } .form-footer { position: static !important; }";
    document.head.append(still);
  });
  const found: {
    width: number;
    theme: string;
    id: string;
    impact: string | null | undefined;
    help: string;
    targets: string[];
  }[] = [];

  // On a phone and on a desk, whichever the screen is on now, then back. An emulated phone (a touch screen) stays
  // its own size: WebKit doesn't lay a phone out quite the same after being stretched to a desk and back, and the
  // desk is checked in Chromium anyway.
  const touch = await page.evaluate(
    () => matchMedia("(pointer: coarse)").matches,
  );
  const other =
    viewport!.width < 700
      ? { width: 1280, height: 800 }
      : { width: 390, height: 900 };
  for (const size of touch ? [viewport!] : [viewport!, other]) {
    if (!touch) await page.setViewportSize(size);
    await page.evaluate(() => new Promise(requestAnimationFrame));
    for (const theme of ["light", "dark"]) {
      await page.evaluate(
        (t) => (document.documentElement.dataset.theme = t),
        theme,
      );
      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      for (const v of results.violations) {
        found.push({
          width: size.width,
          theme,
          id: v.id,
          impact: v.impact,
          help: v.help,
          targets: v.nodes.map((n) => n.target.join(" ")),
        });
      }
    }
  }
  if (!touch) await page.setViewportSize(viewport!);
  // Until the page has drawn itself at its own size again, a phone shows the Back button its top bar replaces.
  await page.evaluate(() => new Promise(requestAnimationFrame));

  await page.evaluate((t) => {
    if (t === null) delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = t;
  }, before);
  // Only once the theme is back, so nothing is left changing colour.
  // Reading the layout makes the browser settle every colour now, before transitions are allowed again.
  await page.evaluate(() => {
    void document.documentElement.offsetHeight;
    document.getElementById("a11y-still")?.remove();
  });

  if (reportOnly) {
    mkdirSync("test-results", { recursive: true });
    for (const f of found) {
      appendFileSync(
        "test-results/accessibility.jsonl",
        JSON.stringify({ screen, ...f }) + "\n",
      );
    }
    return;
  }

  expect(
    found.map(
      (f) =>
        `${f.width}px ${f.theme} ${f.id}: ${f.help} (${f.targets.join(", ")})`,
    ),
    `accessibility problems on ${screen}`,
  ).toEqual([]);
}
