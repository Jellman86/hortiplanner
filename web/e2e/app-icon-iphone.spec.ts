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

test("My account switches the app icon and dark theme cleanly on a phone", async ({
  page,
}) => {
  await stubAccountRoutes(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Settings" })
    .click();
  await page.getByRole("button", { name: "My account" }).click();

  await expect(page.getByRole("heading", { name: "App icon" })).toBeVisible();

  const iconChoices = page
    .getByRole("group", { name: "App icon" })
    .getByRole("button");
  await expect(iconChoices).toHaveCount(10);

  const ledgerButton = page.getByRole("button", {
    name: "Linen ledger",
    exact: true,
  });
  await expect(ledgerButton).toHaveAttribute("aria-pressed", "true");

  // Switch to the Pot and trowel icon and verify the top bar and browser favicon update.
  const pottingButton = page.getByRole("button", {
    name: "Pot and trowel",
    exact: true,
  });
  await pottingButton.click();
  await expect(pottingButton).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".topbar .brand-icon")).toHaveAttribute(
    "src",
    "/icons/potting.png",
  );
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/icons/potting.png",
  );
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "href",
    "/icons/potting.png",
  );

  // Reload and confirm the chosen icon persists on this device.
  await page.reload();
  await expect(page.locator(".topbar .brand-icon")).toHaveAttribute(
    "src",
    "/icons/potting.png",
  );
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/icons/potting.png",
  );
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "href",
    "/icons/potting.png",
  );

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
  await expect(page.locator(".sidebar .brand-icon")).toHaveAttribute(
    "src",
    "/icons/potting.png",
  );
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
