import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

async function stubAccountRoutes(page: import("@playwright/test").Page) {
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/account/settings": {
        hasPassword: true,
        hasPasskey: false,
        hasPin: false,
        nameOnly: false,
        hasTune: false,
        tuneOn: false,
        externalSignInName: null,
        hasExternalLogin: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/attention": { total: 0, groups: [] },
      "/api/features": [],
    };
    const body = data[url.pathname];
    await route.fulfill({ json: body !== undefined ? body : [] });
  });
}

test("the app has one icon, and My account switches to dark on a phone", async ({
  page,
}) => {
  await stubAccountRoutes(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  // Every picture a browser or phone asks for is there, and the one in the bar is drawn with the page.
  await expect(page.locator(".topbar svg.app-logo")).toBeVisible();
  const pictures = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) =>
      links.map((link) => (link as HTMLLinkElement).getAttribute("href")!),
    );
  expect(pictures).toEqual([
    "/favicon-48.png",
    "/favicon.svg",
    "/apple-touch-icon.png",
  ]);
  const manifest = (await (
    await page.request.get("/manifest.webmanifest")
  ).json()) as { icons: { src: string }[] };
  for (const picture of [
    ...pictures,
    ...manifest.icons.map((icon) => icon.src),
  ]) {
    const reply = await page.request.get(picture);
    expect(reply.headers()["content-type"], picture).toContain("image/");
  }

  // Switch to Dark mode and verify contrast and horizontal fit on phone and desk.
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Settings" })
    .click();
  await page.getByRole("button", { name: "My account" }).click();
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  const phoneOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(phoneOverflow).toBe(false);
  await expectAccessible(page, "My account dark mode (phone)");

  if (process.env.LAYOUT_SHOTS) {
    await page.screenshot({
      path: `${process.env.LAYOUT_SHOTS}/settings-my-account-dark-390.png`,
      fullPage: true,
    });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".sidebar svg.app-logo")).toBeVisible();
  const desktopOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(desktopOverflow).toBe(false);
  await expectAccessible(page, "My account dark mode (desktop)");

  if (process.env.LAYOUT_SHOTS) {
    await page.screenshot({
      path: `${process.env.LAYOUT_SHOTS}/settings-my-account-dark-1440.png`,
      fullPage: true,
    });
  }
});
