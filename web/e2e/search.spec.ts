import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// Search in the bar along the top: a button that opens a panel, also opened with Ctrl+K on a desk, and a sheet under the
// bar on a phone.
const tray = (
  labelCode: string,
  commonName: string,
  variety: string | null,
) => ({
  id: `tray-${labelCode}`,
  labelCode,
  kind: "Tray",
  contents: [
    {
      batchId: `batch-${labelCode}`,
      traceabilityCode: `B-2025-${labelCode.slice(-3)}`,
      plantId: commonName.toLowerCase(),
      commonName,
      variety,
      quantity: 40,
      source: "SeedLot",
      notCounted: false,
      rough: false,
      sown: null,
      costMissing: false,
    },
  ],
  locationId: "bench-b",
  locationName: "Greenhouse 2, Bench B",
  potSizeId: null,
  potSizeName: null,
  stage: "Germinated",
  stageSince: "2026-11-01T09:00:00Z",
  startedAt: "2026-10-20T09:00:00Z",
});

const plant = (
  id: string,
  commonName: string,
  variety: string | null,
  botanicalName: string | null,
) => ({
  id,
  commonName,
  variety,
  botanicalName,
  category: null,
  position: null,
  watering: null,
  hardiness: null,
  xylellaHost: null,
  protectedVariety: false,
  vatBand: "Standard",
  archived: false,
  prices: [],
  hasPhoto: false,
});

const place = (
  id: string,
  name: string,
  path: string,
  labelCode: string,
  kind: string,
  parentId: string | null,
) => ({
  id,
  name,
  kind,
  parentId,
  archived: false,
  photoIds: [],
  path,
  labelCode,
  lastUsedAt: null,
  askablePhotoIds: [],
});

async function signIn(page: Page, isOwner = true) {
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/containers/active": [
        tray("C000012", "Lavender", "Hidcote"),
        tray("C000013", "Lavender", "Hidcote"),
        tray("C000120", "Salvia", "Hot Lips"),
      ],
      // A tray chosen from the results opens as if scanned.
      "/api/containers/by-label/C000012": tray(
        "C000012",
        "Lavender",
        "Hidcote",
      ),
      "/api/plants": [
        plant("lavender", "Lavender", "Hidcote", "Lavandula angustifolia"),
        plant("sea-lavender", "Sea lavender", null, "Limonium platyphyllum"),
        plant("salvia", "Salvia", "Hot Lips", "Salvia microphylla"),
      ],
      "/api/plants/lavender/card": {
        id: "lavender",
        commonName: "Lavender",
        variety: "Hidcote",
        botanicalName: "Lavandula angustifolia",
        category: null,
        position: null,
        watering: null,
        hardiness: null,
        xylellaHost: false,
        protectedVariety: false,
        archived: false,
        hasPhoto: false,
        photoCredit: null,
        linkedToSpecies: false,
        family: null,
        nativeToUk: null,
        description: null,
        growing: null,
        notes: [],
        lookupUnavailable: false,
      },
      "/api/plants/lavender/family-tree": {
        linked: false,
        unavailable: false,
        lineage: [],
        relatives: [],
      },
      "/api/locations": [
        place(
          "greenhouse-2",
          "Greenhouse 2",
          "Greenhouse 2",
          "P0002",
          "Greenhouse",
          null,
        ),
        place(
          "bench-b",
          "Bench B",
          "Greenhouse 2, Bench B",
          "P0012",
          "Bench",
          "greenhouse-2",
        ),
      ],
    };
    await route.fulfill({
      json: Object.hasOwn(data, url.pathname) ? data[url.pathname] : [],
    });
  });

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Hello, Test owner" }),
  ).toBeVisible();
  // Record work gives the scan box focus once it has loaded, for a USB scanner; searching starts after that.
  await expect(
    page.getByRole("textbox", { name: "Scan a label" }),
  ).toBeFocused();
}

test("on a phone search drops from the bar as a sheet the width of the screen", async ({
  page,
}) => {
  await signIn(page);
  const bar = page.locator(".topbar");
  const button = bar.getByRole("button", { name: "Search", exact: true });
  await expect(button).toBeVisible();
  await button.click();

  const panel = page.getByRole("dialog", { name: "Search Hortiplanner" });
  const field = panel.getByRole("combobox");
  await expect(panel).toBeVisible();
  await expect(field).toBeFocused();

  // Under the bar, edge to edge, and ending above the bar along the bottom.
  const width = page.viewportSize()!.width;
  const sheet = (await panel.boundingBox())!;
  const top = (await bar.boundingBox())!;
  const bottom = (await page.locator(".bottom-nav").boundingBox())!;
  expect(sheet.x).toBe(0);
  expect(Math.round(sheet.width)).toBe(width);
  expect(sheet.y).toBeGreaterThanOrEqual(top.y + top.height - 1);
  expect(sheet.y + sheet.height).toBeLessThanOrEqual(bottom.y);
  // No keyboard hints where there's no keyboard.
  await expect(panel.locator(".search-hints")).toBeHidden();

  await field.fill("lav");
  await expect(
    panel.getByRole("group", { name: "Trays" }).getByRole("option"),
  ).toHaveCount(2);
  await panel
    .getByRole("group", { name: "Trays" })
    .getByRole("option")
    .first()
    .click();
  await expect(panel).toBeHidden();
  await expect(page.getByRole("heading", { name: /C000012/ })).toBeVisible();

  // It closes with its own button, as a phone has no Escape key.
  await button.click();
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Close search" }).click();
  await expect(panel).toBeHidden();
});

test("search opens from the bar, finds things and closes with Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await signIn(page);

  const button = page.getByRole("button", { name: "Search", exact: true });
  await button.click();
  const panel = page.getByRole("dialog", { name: "Search Hortiplanner" });
  const field = panel.getByRole("combobox");
  await expect(panel).toBeVisible();
  await expect(field).toBeFocused();
  await expect(panel.getByRole("group", { name: "Go to" })).toBeVisible();

  await field.fill("lav");
  await expect(
    panel.getByRole("group", { name: "Trays" }).getByRole("option"),
  ).toHaveCount(2);
  const plants = panel
    .getByRole("group", { name: "Plants" })
    .getByRole("option");
  await expect(plants).toHaveCount(2);
  await expect(plants.first()).toContainText("Lavender 'Hidcote'");
  await expect(plants.first()).toContainText("Growing in 2 trays");

  // The first result is ready for Enter; the arrow keys move through the rest.
  const options = panel.getByRole("option");
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await field.press("ArrowDown");
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(field).toHaveAttribute(
    "aria-activedescendant",
    (await options.nth(1).getAttribute("id"))!,
  );

  await field.fill("zzzz");
  await expect(panel.getByText("Nothing matches “zzzz”.")).toBeVisible();

  await field.press("Escape");
  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();

  // The button closes what it opened.
  await button.click();
  await expect(panel).toBeVisible();
  await button.click();
  await expect(panel).toBeHidden();
});

test("Ctrl+K opens search and Enter goes to the best match", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  await signIn(page);

  await page.keyboard.press("Control+k");
  const panel = page.getByRole("dialog", { name: "Search Hortiplanner" });
  const field = panel.getByRole("combobox");
  await expect(field).toBeFocused();

  // An exact code comes first, whatever else matches.
  await field.fill("P0012");
  await expect(panel.getByRole("option").first()).toContainText("Bench B");
  await expect(panel.getByRole("option").first()).toContainText(
    "Bench in Greenhouse 2",
  );

  // Everyday words find pages.
  await field.fill("sales");
  await expect(panel.getByRole("option").first()).toContainText(
    "Trade invoices",
  );
  await field.press("Enter");
  await expect(panel).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Trade invoices", level: 1 }),
  ).toBeVisible();

  // A place chosen with the mouse opens its page.
  await page.keyboard.press("Control+k");
  await field.fill("bench b");
  await panel
    .getByRole("group", { name: "Places" })
    .getByRole("option", { name: /Bench B/ })
    .click();
  await expect(panel).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Bench B", level: 1 }),
  ).toBeVisible();

  // A plant opens its own page, not the list of plants.
  await page.keyboard.press("Control+k");
  await field.fill("lavender hid");
  await expect(panel.getByRole("option").first()).toContainText(
    "Lavender 'Hidcote'",
  );
  await panel
    .getByRole("group", { name: "Plants" })
    .getByRole("option", { name: /Lavender 'Hidcote'/ })
    .click();
  await expect(
    page.getByRole("heading", { name: /Lavender/, level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "All plants" })).toHaveCount(
    0,
  );
});

test("staff search only what staff can open", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await signIn(page, false);

  await page.getByRole("button", { name: "Search", exact: true }).click();
  const panel = page.getByRole("dialog", { name: "Search Hortiplanner" });
  await panel.getByRole("combobox").fill("invoices");
  await expect(panel.getByText("Nothing matches “invoices”.")).toBeVisible();

  // A batch code finds its trays, saying why, rather than the owner's trace report.
  await panel.getByRole("combobox").fill("B-2025-012");
  await expect(panel.getByRole("group", { name: "Batches" })).toHaveCount(0);
  await expect(
    panel.getByRole("group", { name: "Trays" }).getByRole("option"),
  ).toContainText("From batch B-2025-012");
});
