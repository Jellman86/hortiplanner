import { type Locator, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

// The everyday screens and every Settings page, with the example data, at a phone, a tablet, a small laptop and four
// desks: none may scroll sideways, and nothing may stick out past the page's edge.
// It needs its own example data in each browser. Run with npm run e2e:layout or npm run e2e:layout:webkit.
// Set LAYOUT_SHOTS to a folder to save a picture of each screen at each width.
const shots = process.env.LAYOUT_SHOTS;
const widths = [390, 768, 1024, 1280, 1440, 1512, 1920];

async function box(locator: Locator) {
  await expect(locator).toBeVisible();
  return (await locator.boundingBox())!;
}

function expectWithinPixel(actual: number, expected: number) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1);
}

const sidebar = (page: Page, name: string) =>
  page.locator(".sidebar").getByRole("button", { name, exact: true });

test.use({ actionTimeout: 10_000 });

test("the screens fit the width of a phone, a tablet and a desk", async ({
  page,
}) => {
  test.setTimeout(600_000);
  const overflowing: string[] = [];
  const main = page.locator("main");
  const hubOffsets = new Map<string, number>();

  async function checkDesktop(name: string, width: number) {
    const rem = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).fontSize),
    );
    const pageBox = await box(main);
    const pageWidth = ["new-batch", "lost", "new-invoice"].includes(name)
      ? 48
      : [
            "record-work",
            "figures",
            "production",
            "seed-stock",
            "places",
            "place",
            "consumables",
            "new-lifecycle",
            "plants",
            "invoices",
            "costs-to-fill-in",
          ].includes(name)
        ? 92
        : 76;
    if (name.startsWith("settings-")) {
      const layout = await box(page.locator(".settings-layout"));
      const nav = await box(page.getByRole("navigation", { name: "Settings" }));
      // The label pages may use the wide cap. The others keep to the ordinary one, right beside the list of pages.
      const cap = [
        "settings-printers",
        "settings-label-rolls",
        "settings-labels",
        "settings-adjust-and-test",
      ].includes(name)
        ? 92
        : 76;
      expectWithinPixel(pageBox.x, nav.x + nav.width);
      expectWithinPixel(
        pageBox.width,
        Math.min(layout.width - nav.width, cap * rem),
      );
      return;
    }
    expect(pageBox.width, `${name} at ${width}px`).toBeLessThanOrEqual(
      pageWidth * rem + 1,
    );
    {
      const content = await box(page.locator(".with-sidebar > .content"));
      expectWithinPixel(
        pageBox.width,
        Math.min(content.width, pageWidth * rem),
      );
      const hubNav = main.locator(".hub-nav");
      if (await hubNav.isVisible()) {
        const key = `${width} ${await hubNav.getAttribute("aria-label")}`;
        const navX = (await box(hubNav)).x;
        const previousX = hubOffsets.get(key);
        if (previousX === undefined) hubOffsets.set(key, navX);
        else expectWithinPixel(navX, previousX);
      } else {
        expectWithinPixel(
          pageBox.x - content.x,
          (content.width - pageBox.width) / 2,
        );
      }
    }

    async function beside(left: Locator, right: Locator) {
      const [first, next] = await Promise.all([box(left), box(right)]);
      expect(next.x).toBeGreaterThan(first.x + first.width);
      expect(Math.abs(first.y - next.y)).toBeLessThan(2);
    }

    if (name === "money") {
      const tiles = main.locator(".stat-tiles");
      const chartCard = main.locator(".seasonal-cash-card");
      const [tilesBox, chartBox] = await Promise.all([
        box(tiles),
        box(chartCard),
      ]);
      expectWithinPixel(chartBox.x, tilesBox.x);
      expectWithinPixel(chartBox.width, tilesBox.width);
      const mix = main.locator(".money-analytics > section").first();
      const ledger = main.locator(".money-analytics > section").last();
      // One above the other, so the ledger has room for every column.
      for (const card of [mix, ledger]) {
        const cardBox = await box(card);
        expectWithinPixel(cardBox.x, tilesBox.x);
        expectWithinPixel(cardBox.width, tilesBox.width);
      }
      expect(
        await ledger
          .locator(".wide-only .table-wrap")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
        "No column of the monthly ledger is cut off",
      ).toBeLessThanOrEqual(1);
      const table = main.locator(".recent-takings .table-wrap").first();
      expectWithinPixel((await box(table)).width, tilesBox.width);
    } else if (name === "purchases") {
      const table = main.locator(".table-wrap").first();
      await expect(table).toBeVisible();
      if (width === 1920) {
        expect(
          await table.evaluate((el) => el.scrollWidth - el.clientWidth),
          "The purchases table fits at a wide desk",
        ).toBeLessThanOrEqual(1);
      }
    } else if (name === "record-work") {
      const scan = main.locator(".split.home > section").first();
      const recent = main.locator(".split.home > section").nth(1);
      const overview = main.locator(".home-glance");
      await beside(scan, recent);
      await beside(recent, overview);
    } else if (name === "figures") {
      for (const item of await main
        .locator(".money-figures > :is(.segmented, .caution)")
        .all()) {
        expect((await box(item)).width).toBeLessThanOrEqual(48 * rem + 1);
      }
    } else if (name === "plants") {
      const search = await box(
        main.getByRole("searchbox", { name: "Find or add a plant" }),
      );
      expect(search.width).toBeLessThanOrEqual(48 * rem + 1);
    } else if (name === "plant") {
      const media = main.locator(".plant-page-media");
      const notes = main.locator(".plant-page-read");
      await beside(media, notes);
      const search = main.getByRole("searchbox", {
        name: "Search for this plant",
      });
      await expect(search).toBeVisible();
      const [searchBox, notesBox] = await Promise.all([
        box(search),
        box(notes),
      ]);
      expect(searchBox.x).toBeGreaterThanOrEqual(notesBox.x - 1);
      expect(searchBox.x + searchBox.width).toBeLessThanOrEqual(
        notesBox.x + notesBox.width + 1,
      );
    } else if (name === "new-invoice") {
      const customer = await box(main.locator("form > .form-card").first());
      for (const item of await main
        .locator("form > :is(.invoice-line, .card)")
        .all()) {
        const itemBox = await box(item);
        expectWithinPixel(itemBox.x, customer.x);
        expectWithinPixel(itemBox.width, customer.width);
      }
    }
  }

  async function check(name: string) {
    // Lists fill in after the heading, and the app may keep asking for things, so idle is waited for only so long.
    await page
      .waitForLoadState("networkidle", { timeout: 5_000 })
      .catch(() => {});
    await page.waitForTimeout(300);
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 900 ? 844 : 1000 });
      // Container queries and grids settle after the resize.
      await page.waitForTimeout(150);
      if (name === "record-work" && (width === 390 || width === 1440)) {
        await page.screenshot({ path: `build/peek/dashboard-${width}.png` });
        if (width === 390) {
          expect((await box(page.locator(".home-lookup"))).y).toBeLessThan(
            (await box(page.locator(".lifecycle-bench-bar"))).y,
          );
        }
      }
      const wide = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      if (wide > 0) {
        overflowing.push(`${name} at ${width}px is ${wide}px too wide`);
      }
      // Something can stick out of its page without the page scrolling, such as a form's row too wide for it.
      const sticking = await page.evaluate(() => {
        const main = document.querySelector("main");
        if (!main) {
          return [];
        }
        const edge = main.getBoundingClientRect().right;
        const found: string[] = [];
        for (const element of main.querySelectorAll<HTMLElement>("*")) {
          const box = element.getBoundingClientRect();
          if (box.width === 0 || box.right <= edge + 1) {
            continue;
          }
          // Inside something that scrolls or clips on purpose, such as a wide table's frame.
          let clipped = false;
          for (
            let parent = element.parentElement;
            parent && parent !== main;
            parent = parent.parentElement
          ) {
            if (getComputedStyle(parent).overflowX !== "visible") {
              clipped = true;
              break;
            }
          }
          if (!clipped) {
            found.push(
              `${element.tagName.toLowerCase()}.${[...element.classList].join(".")}`,
            );
          }
        }
        return found.slice(0, 3);
      });
      if (sticking.length > 0) {
        overflowing.push(
          `${name} at ${width}px has ${sticking.join(", ")} past the page's edge`,
        );
      }
      if (width === 390) {
        const bar = await page.evaluate(() => {
          const nav = document.querySelector(".bottom-nav");
          return nav ? nav.scrollWidth - nav.clientWidth : 0;
        });
        if (bar > 0) {
          overflowing.push(`${name}: the bottom bar is ${bar}px too wide`);
        }
      }
      const desk = name.startsWith("settings-") ? 1280 : 1440;
      if (width >= desk && name !== "setup") {
        await checkDesktop(name, width);
      }
      if (shots) {
        await page.screenshot({
          path: `${shots}/${name}-${width}.png`,
          fullPage: true,
        });
      }
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
  }

  if (shots) {
    mkdirSync(shots, { recursive: true });
  }
  page.on("dialog", (dialog) => void dialog.accept());
  await page.setViewportSize({ width: 1440, height: 1000 });

  await page.goto("/");
  await check("setup");
  await page.getByLabel("Setup code").fill("e2e-setup-code");
  await page.getByLabel("Your name").fill("Sam Fielding");
  await page
    .getByLabel("Password (at least 8 characters)")
    .fill("layout-example-password");
  await page.getByRole("button", { name: "Use this password" }).click();
  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible();

  await sidebar(page, "Settings").click();
  await page.getByRole("button", { name: "Data and backups" }).first().click();
  await page.getByRole("button", { name: "Load example data" }).click();
  await expect(
    page.getByRole("button", { name: "Load example data" }),
  ).toHaveCount(0);

  await sidebar(page, "Record work").click();
  await expect(page.getByRole("heading", { name: "Recent" })).toBeVisible();
  await check("record-work");

  // Each place in the sidebar, then the other pages in its row: the screen's name is the page's.
  const row = (hub: string, name: string) =>
    page.getByRole("navigation", { name: hub }).getByRole("button", { name });
  for (const [hub, pages] of [
    ["Production", ["Production"]],
    ["Seed store", ["Seed stock", "Pot sizes", "Consumables"]],
    ["Plants", ["Plants", "Mother plants"]],
    ["Places", ["Places", "Climate"]],
    ["Selling", ["Invoices", "Customers"]],
    ["Buying", ["Purchases", "Suppliers"]],
    ["Plant passports", ["Plant health register", "Consignments"]],
    ["Money and figures", ["Money", "Figures"]],
  ] as const) {
    await sidebar(page, hub).click();
    for (const [index, name] of pages.entries()) {
      if (index > 0) await row(hub, name).click();
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
      await check(name.toLowerCase().replaceAll(" ", "-"));
    }
  }

  // Specialist Production tools, the New plant lifecycle wizard, and Jobs from Record work.
  await sidebar(page, "Production").click();
  await page.getByRole("button", { name: "Trace a batch" }).click();
  await expect(
    page.getByRole("heading", { name: "Trace a batch", exact: true }),
  ).toBeVisible();
  await check("trace-a-batch");

  await sidebar(page, "Production").click();
  await page.getByRole("button", { name: "New plant lifecycle" }).click();
  await expect(
    page.getByRole("heading", { name: "New plant lifecycle" }),
  ).toBeVisible();
  await check("new-lifecycle");

  await sidebar(page, "Production").click();
  await page.getByRole("button", { name: "Trays & bulk work" }).click();
  await page.getByRole("button", { name: "Start a new batch" }).click();
  await expect(page.locator("main h1").first()).toBeVisible();
  await check("new-batch");
  await sidebar(page, "Record work").click();
  await page.getByRole("button", { name: "See all the jobs" }).click();
  await expect(page.getByRole("heading", { name: "Jobs" })).toBeVisible();
  await check("jobs");

  // Costs to fill in has no place in the sidebar: it's reached from Figures, as from the bell.
  await sidebar(page, "Money and figures").click();
  await row("Money and figures", "Figures").click();
  await page.getByRole("button", { name: "Go to Costs to fill in" }).click();
  await expect(
    page.getByRole("heading", { name: "Costs to fill in" }),
  ).toBeVisible();
  await check("costs-to-fill-in");

  await sidebar(page, "Plants").click();
  await page.setViewportSize({ width: 1920, height: 1000 });
  const catalogueSearch = main.getByRole("searchbox", {
    name: "Find or add a plant",
  });
  await catalogueSearch.fill("Lavender");
  const [matches, allPlants] = await Promise.all([
    box(main.locator(".plant-list-search .card-grid.appear").first()),
    box(main.locator(":scope > .card-grid")),
  ]);
  expectWithinPixel(matches.width, allPlants.width);
  await catalogueSearch.clear();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator(".plant-card").first().click();
  await expect(
    page.locator(".plant-page, .plant-layout").first(),
  ).toBeVisible();
  await check("plant");

  await sidebar(page, "Places").click();
  await page.locator(".place-row").first().click();
  await expect(page.locator("h1")).toBeVisible();
  await check("place");

  await sidebar(page, "Production").click();
  await page.getByRole("button", { name: "Trace a batch" }).click();
  await page.locator(".place-row").first().click();
  await expect(page.locator("h1")).toContainText("Batch");
  await expect(
    page.getByRole("heading", { name: "What it cost and took" }),
  ).toBeVisible();
  await check("batch");
  await expectAccessible(page, "Trace report, with what it cost");

  // One of the batch's trays.
  await page.locator(".split.trace .place-row").first().click();
  await expect(page.locator(".tray-layout")).toBeVisible();
  await check("tray");

  // A one-task step in two columns.
  await page.getByRole("button", { name: "Lost", exact: true }).click();
  await expect(page.locator(".action-columns")).toBeVisible();
  await check("lost");

  // A new invoice, with the customer, line and total cards sharing the same width.
  await sidebar(page, "Selling").click();
  await page.getByRole("button", { name: "New invoice" }).click();
  await expect(
    page.getByRole("heading", { name: "New invoice" }),
  ).toBeVisible();
  await check("new-invoice");

  await sidebar(page, "Settings").click();
  const settings = page.getByRole("navigation", { name: "Settings" });
  for (const item of await settings.getByRole("button").allTextContents()) {
    const name = item.trim();
    if (!name || name === "Sign out") {
      continue;
    }
    await settings.getByRole("button", { name, exact: true }).click();
    await expect(page.locator("main h1").last()).toBeVisible();
    await check(`settings-${name.toLowerCase().replaceAll(" ", "-")}`);
  }

  // A printer's own page, with a roll loaded so every part of it has something to show.
  const added = await page.request.post("/api/label-stocks", {
    data: {
      name: "Stick-in tags",
      form: "StickIn",
      widthMm: 98,
      heightMm: 25,
      mediaType: "Gap",
      gapMm: 3,
      printMethod: "ThermalTransfer",
      unprintableRightMm: 25,
      darkness: 22,
    },
  });
  expect(added.ok()).toBe(true);
  const saved = await page.request.post("/api/printers", {
    data: {
      name: "Potting shed",
      address: "192.168.1.20",
      port: 9100,
      language: "Zpl",
      dotsPerInch: 300,
      labels: ["PlantLabel"],
      loadedStockId: (await added.json()).id,
    },
  });
  expect(saved.ok()).toBe(true);
  for (const name of ["Printers", "Label rolls"]) {
    await settings.getByRole("button", { name, exact: true }).click();
    await expect(page.getByText("Stick-in tags").first()).toBeVisible();
    await check(`settings-${name.toLowerCase().replaceAll(" ", "-")}`);
  }
  await settings.getByRole("button", { name: "Printers", exact: true }).click();
  await page
    .getByRole("button", { name: "Adjust and test Potting shed" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Adjust and test Potting shed" }),
  ).toBeVisible();
  await page.getByText("More printer controls").click();
  await check("settings-adjust-and-test");

  expect(overflowing, "screens that don't fit").toEqual([]);
});
