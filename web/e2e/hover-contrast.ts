import type { Locator } from "@playwright/test";
import { expect } from "@playwright/test";

// Measure the foregrounds against the row background with the pointer over it.
export async function hovered(row: Locator) {
  await row.hover();
  return row.evaluate((element) => {
    for (const animation of element.getAnimations()) animation.finish();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    const rgb = (colour: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = colour;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    };
    const luminance = (channels: number[]) => {
      const [r, g, b] = channels.map((channel) => {
        const c = channel / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const background = rgb(getComputedStyle(element).backgroundColor);
    const contrast = (selector: string) => {
      const text = luminance(
        rgb(getComputedStyle(element.querySelector(selector)!).color),
      );
      const behind = luminance(background);
      return (Math.max(text, behind) + 0.05) / (Math.min(text, behind) + 0.05);
    };
    const probe = document.createElement("span");
    probe.style.color = "var(--primary-hover)";
    document.body.append(probe);
    const primaryHover = rgb(getComputedStyle(probe).color);
    probe.remove();
    return {
      greenFill: background.join() === primaryHover.join(),
      title: contrast("strong"),
      date: contrast(".muted"),
      icon: element.querySelector("svg") ? contrast("svg") : null,
    };
  });
}

export async function expectSelectedHoverContrast(row: Locator) {
  await expect(row).toHaveAttribute("aria-pressed", "true");
  const page = row.page();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const look = await hovered(row);
    expect(look.title, colorScheme).toBeGreaterThanOrEqual(4.5);
    expect(look.date, colorScheme).toBeGreaterThanOrEqual(4.5);
    if (look.icon !== null) {
      expect(look.icon, colorScheme).toBeGreaterThanOrEqual(3);
    }
  }
  await page.emulateMedia({ colorScheme: null });
}
