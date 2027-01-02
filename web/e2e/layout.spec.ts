import { chromium, type Locator, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";
import { touchingBlocks } from "./touching";

// The everyday screens and every Settings page, with the example data, at a phone, a tablet, a small laptop and four
// desks: none may scroll sideways, and nothing may stick out past the page's edge.
// It needs its own example data in each browser. Run with npm run e2e:layout or npm run e2e:layout:webkit.
// Set LAYOUT_SHOTS to a folder to save a picture of each screen at each width.
const shots = process.env.LAYOUT_SHOTS;
const widths = [320, 390, 768, 1024, 1280, 1440, 1512, 1920];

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
  const touching: string[] = [];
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
            "needs-a-look",
            "missing-details",
            "trays-and-bulk-work",
            "figures",
            "production",
            "seed-store",
            "pot-sizes",
            "places",
            "place",
            "consumables",
            "new-lifecycle",
            "plants",
            "mother-plants",
            "trade-invoices",
            "customers",
            "supplier-invoices",
            "add-purchase-step-2",
            "suppliers",
            "where-we-stand",
            "plant-health-register",
            "consignments",
            "money",
            "trace-a-batch",
            "batch",
            "jobs",
            "costs-to-fill-in",
            "climate",
          ].includes(name)
        ? 92
        : 76;
    if (name.startsWith("settings-")) {
      const layout = await box(page.locator(".settings-layout"));
      const nav = await box(page.getByRole("navigation", { name: "Settings" }));
      // Wide list, nursery details and label pages may use the wide cap. The others keep to the ordinary one, right beside the list of pages.
      const cap = [
        "settings-nursery-details",
        "settings-printers",
        "settings-label-rolls",
        "settings-labels",
        "settings-adjust-and-test",
        "settings-staff",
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
      const isWideMap = await main.evaluate((el) =>
        el.classList.contains("wide-map"),
      );
      const expectedLeft = isWideMap
        ? 0
        : Math.max(0, (content.width - 92 * rem) / 2);
      expectWithinPixel(pageBox.x - content.x, expectedLeft);
      const hubNav = main.locator(".hub-nav");
      if (await hubNav.isVisible()) {
        const key = `${width} ${await hubNav.getAttribute("aria-label")}`;
        const navX = (await box(hubNav)).x;
        const previousX = hubOffsets.get(key);
        if (previousX === undefined) hubOffsets.set(key, navX);
        else expectWithinPixel(navX, previousX);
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
    } else if (name === "supplier-invoices") {
      const table = main.locator(".table-wrap").first();
      await expect(table).toBeVisible();
      if (width === 1920) {
        expect(
          await table.evaluate((el) => el.scrollWidth - el.clientWidth),
          "The Buying table fits at a wide desk",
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
      for (const pair of await touchingBlocks(page)) {
        touching.push(`${name} at ${width}px: ${pair}`);
      }
      if (width <= 390) {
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
    .getByLabel("Password (at least 12 characters)")
    .fill("layout-example-password");
  await page.getByRole("button", { name: "Use this password" }).click();
  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible({ timeout: 30_000 });

  await sidebar(page, "Settings").click();
  await page.getByRole("button", { name: "Data and backups" }).first().click();
  await page.getByRole("button", { name: "Load example data" }).click();
  await expect(
    page.getByRole("button", { name: "Load example data" }),
  ).toHaveCount(0, { timeout: 30_000 });

  await sidebar(page, "Record work").click();
  await expect(page.getByRole("heading", { name: "Recent" })).toBeVisible();
  await check("record-work");

  await page
    .getByRole("button", { name: /^Needs a look, \d/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Needs a look" }),
  ).toBeVisible();
  await check("needs-a-look");
  await page.getByRole("button", { name: /^Missing details/ }).click();
  await check("missing-details");

  // Each place in the sidebar, then the other pages in its row: the screen's name is the page's.
  const row = (hub: string, name: string) =>
    page.getByRole("navigation", { name: hub }).getByRole("button", { name });
  for (const [hub, pages] of [
    ["Production", ["Production"]],
    ["Seed store", ["Seed store", "Pot sizes", "Consumables"]],
    ["Plants", ["Plants", "Mother plants"]],
    ["Places", ["Places", "Climate"]],
    ["Selling", ["Trade invoices", "Customers"]],
    ["Buying", ["Supplier invoices", "Suppliers"]],
    [
      "Plant passports",
      ["Where we stand", "Plant health register", "Consignments"],
    ],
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
  await page.getByRole("button", { name: "Add invoice or seed" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Add invoice or seed",
    }),
  ).toBeVisible();
  await check("new-lifecycle");

  await sidebar(page, "Production").click();
  await page.getByRole("button", { name: "Trays & bulk work" }).click();
  await expect(
    page.getByRole("heading", { name: "Trays & bulk work", exact: true }),
  ).toBeVisible();
  await check("trays-and-bulk-work");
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
  // In the first days of a year the example batches were all started last year.
  await page.getByRole("button", { name: "All of them", exact: true }).click();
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
  await page
    .getByRole("button", { name: "Show what it cost and took" })
    .click();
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
  await page.getByRole("button", { name: "New trade invoice" }).click();
  await expect(
    page.getByRole("heading", { name: "New trade invoice" }),
  ).toBeVisible();
  await check("new-invoice");

  // Step 2 of Add a supplier invoice (items), where the "Not for the nursery" tick and its help must stay inside the card.
  await sidebar(page, "Buying").click();
  await page.getByRole("button", { name: "Add a supplier invoice" }).click();
  await expect(
    page.getByRole("heading", { name: "Add a supplier invoice" }),
  ).toBeVisible();
  const supplierSelect = main.locator("select").first();
  const firstSupplier = await supplierSelect
    .locator("option")
    .nth(1)
    .getAttribute("value");
  if (firstSupplier) {
    await supplierSelect.selectOption(firstSupplier);
  }
  await main.getByRole("button", { name: "Next", exact: true }).click();
  await expect(
    page.locator(".not-for-nursery-tick input[type='checkbox']").first(),
  ).toBeVisible();
  await check("add-purchase-step-2");

  await sidebar(page, "Settings").click();
  const settings = page.getByRole("navigation", { name: "Settings" });
  await expect(settings).toBeVisible();

  // A phone and a tablet show a menu instead of the list beside the page.
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    const menu = page.locator(".settings-menu");
    await expect(
      menu.getByRole("button", { name: "Nursery details" }),
    ).toBeVisible();
    const rows = await menu
      .getByRole("button")
      .evaluateAll((all) =>
        all.map((row) => row.getBoundingClientRect().height),
      );
    expect(Math.min(...rows), `Settings rows at ${width}px`).toBeGreaterThan(
      43,
    );
  }
  await check("settings-menu");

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
  expect(touching, "things with no space between them").toEqual([]);
});

async function ensureLayoutSignedIn(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  // Sign in if the first test already ran setup, or set up a fresh copy.
  const setupCode = page.getByLabel("Setup code");
  const signInHeading = page.getByRole("heading", { name: "Sign in" });
  await expect(
    setupCode.or(signInHeading).or(sidebar(page, "Production")),
  ).toBeVisible();
  if (await setupCode.isVisible()) {
    await setupCode.fill("e2e-setup-code");
    await page.getByLabel("Your name").fill("Sam Fielding");
    await page
      .getByLabel("Password (at least 12 characters)")
      .fill("layout-example-password");
    await page.getByRole("button", { name: "Use this password" }).click();
  } else if (await signInHeading.isVisible()) {
    const pick = page.getByRole("button", { name: /Sam Fielding/ });
    if (await pick.isVisible()) await pick.click();
    const nameInput = page.getByLabel("Your name");
    if (await nameInput.isVisible()) await nameInput.fill("Sam Fielding");
    await page.getByLabel("Password").fill("layout-example-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
  }
  await expect(sidebar(page, "Production")).toBeVisible({ timeout: 30_000 });
}

test("header buttons stay in place while screens load", async ({ page }) => {
  test.setTimeout(180_000);
  await ensureLayoutSignedIn(page);

  // Slow API responses so any header button drawn late or jumping once data arrives is caught.
  await page.route("**/api/**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 220));
    await route.continue().catch(() => {});
  });

  type Shift = { label: string; positions: string[] };
  async function trackHeaderDuring(
    expectedHeading: string,
    navigate: () => Promise<void>,
  ): Promise<Shift[]> {
    await page.evaluate((heading) => {
      const w = window as unknown as {
        __hdrSeen: Map<string, Array<{ x: number; y: number; ms: number }>>;
        __hdrRaf: number;
      };
      w.__hdrSeen = new Map();
      let startedAt: number | null = null;
      const sample = () => {
        const h1 = document.querySelector("main h1");
        const title = h1?.textContent?.trim() ?? "";
        if (title === heading || title.startsWith(heading)) {
          if (startedAt === null) startedAt = performance.now();
          const elapsed = Math.round(performance.now() - startedAt);
          for (const el of document.querySelectorAll<HTMLElement>(
            "main .page-header button, main .hub-nav button, main h1",
          )) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0 || r.top > 340) continue;
            const key =
              (el.tagName === "H1" ? "H1 " : "") +
              (el.textContent
                ?.trim()
                .replace(/\s+/g, " ")
                .replace(/\d+/g, "#") ||
                el.getAttribute("aria-label") ||
                "button");
            const list = w.__hdrSeen.get(key) ?? [];
            const x = Math.round(r.left);
            const y = Math.round(r.top + window.scrollY);
            const last = list.at(-1);
            if (!last || Math.abs(last.x - x) > 1 || Math.abs(last.y - y) > 1) {
              list.push({ x, y, ms: elapsed });
            }
            w.__hdrSeen.set(key, list);
          }
        }
        w.__hdrRaf = requestAnimationFrame(sample);
      };
      sample();
    }, expectedHeading);

    await navigate();
    await expect(
      page.locator("main h1").filter({ hasText: expectedHeading }).first(),
    ).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("main .loading-line")).toHaveCount(0, {
      timeout: 20_000,
    });
    await page
      .waitForLoadState("networkidle", { timeout: 3_000 })
      .catch(() => {});
    await page.waitForTimeout(350);

    return page.evaluate(() => {
      const w = window as unknown as {
        __hdrSeen: Map<string, Array<{ x: number; y: number; ms: number }>>;
        __hdrRaf: number;
      };
      cancelAnimationFrame(w.__hdrRaf);
      const shifts: Array<{ label: string; positions: string[] }> = [];
      for (const [label, pts] of w.__hdrSeen.entries()) {
        if (pts.length > 1) {
          shifts.push({
            label,
            positions: pts.map((p) => `${p.x},${p.y} at ${p.ms}ms`),
          });
        }
      }
      return shifts;
    });
  }

  const shifted: string[] = [];

  // Desk width (1440 px) via sidebar + Production -> Trays & bulk work.
  const deskScreens: Array<[string, string]> = [
    ["Production", "Production"],
    ["Seed store", "Seed store"],
    ["Plants", "Plants"],
    ["Places", "Places"],
    ["Selling", "Trade invoices"],
    ["Buying", "Supplier invoices"],
    ["Plant passports", "Where we stand"],
    ["Money and figures", "Money"],
  ];
  for (const [nav, heading] of deskScreens) {
    const moves = await trackHeaderDuring(heading, () =>
      sidebar(page, nav).click(),
    );
    for (const m of moves) {
      shifted.push(`desk ${nav} -> ${m.label}: ${m.positions.join(" -> ")}`);
    }
  }
  await sidebar(page, "Production").click();
  await expect(
    page.getByRole("button", { name: "Trays & bulk work" }),
  ).toBeEnabled();
  for (const m of await trackHeaderDuring("Trays & bulk work", () =>
    page.getByRole("button", { name: "Trays & bulk work" }).click(),
  )) {
    shifted.push(
      `desk Trays & bulk work -> ${m.label}: ${m.positions.join(" -> ")}`,
    );
  }

  // Phone width (390 px) via bottom bar + More menu.
  await page.setViewportSize({ width: 390, height: 844 });
  const phoneNav = page.getByRole("navigation", { name: "Phone" });
  for (const m of await trackHeaderDuring("Production", () =>
    phoneNav.getByRole("button", { name: "Production", exact: true }).click(),
  )) {
    shifted.push(`phone Production -> ${m.label}: ${m.positions.join(" -> ")}`);
  }
  const moreScreens: Array<[string, string]> = [
    ["Seed store", "Seed store"],
    ["Supplier invoices", "Supplier invoices"],
    ["Trade invoices", "Trade invoices"],
    ["Money", "Money"],
  ];
  for (const [item, heading] of moreScreens) {
    await phoneNav.getByRole("button", { name: "More", exact: true }).click();
    await expect(
      page.locator("main").getByRole("button", { name: item, exact: true }),
    ).toBeVisible();
    for (const m of await trackHeaderDuring(heading, () =>
      page
        .locator("main")
        .getByRole("button", { name: item, exact: true })
        .click(),
    )) {
      shifted.push(`phone ${item} -> ${m.label}: ${m.positions.join(" -> ")}`);
    }
  }

  expect(
    shifted,
    "header buttons or titles that moved after first draw",
  ).toEqual([]);
});

test("Seed stock fits at 390, 1024 and 1920 and hidden file inputs keep scroll position", async ({
  page,
}) => {
  test.setTimeout(120_000);
  page.on("dialog", (dialog) => void dialog.accept());
  await ensureLayoutSignedIn(page);

  await sidebar(page, "Settings").click();
  await page.getByRole("button", { name: "Data and backups" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Data and backups" }),
  ).toBeVisible();
  await expect(page.locator("main .loading-line")).toHaveCount(0);
  const loadExample = page.getByRole("button", { name: "Load example data" });
  if (await loadExample.isVisible().catch(() => false)) {
    await loadExample.click();
    await expect(loadExample).toHaveCount(0, { timeout: 30_000 });
  }

  // Point 1: Seed stock fits at 390, 1024 and 1920 with zero sideways overflow.
  await sidebar(page, "Seed store").click();
  await expect(page.getByRole("heading", { name: "Seed store" })).toBeVisible();
  await page
    .waitForLoadState("networkidle", { timeout: 5_000 })
    .catch(() => {});

  for (const width of [390, 1024, 1920]) {
    await page.setViewportSize({ width, height: width < 900 ? 844 : 1000 });
    await page.waitForTimeout(150);
    const over = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(over, `Seed stock overflow at ${width}px`).toBeLessThanOrEqual(0);
    if (width === 390) {
      const navBox = await box(page.locator(".bottom-nav"));
      expect(navBox.x).toBeGreaterThanOrEqual(0);
      expect(navBox.x + navBox.width).toBeLessThanOrEqual(391);
    }
  }

  // Point 2: Visually hidden inputs stay beside their own label and do not jump scroll to the top.
  await page.setViewportSize({ width: 390, height: 500 });
  const phoneNav = page.getByRole("navigation", { name: "Phone" });
  await phoneNav
    .getByRole("button", { name: "Production", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Add invoice or seed" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Add invoice or seed" }).click();
  const uploadLabel = page
    .locator("label.button-like:has(input.visually-hidden)")
    .first();
  await expect(uploadLabel).toBeVisible();

  // Scroll so the upload control sits well below y = 0.
  await page.evaluate(() => {
    const main = document.querySelector("main") as HTMLElement | null;
    if (main) main.style.paddingTop = "600px";
  });
  await uploadLabel.scrollIntoViewIfNeeded();
  const beforeScrollY = await page.evaluate(() => window.scrollY);
  expect(beforeScrollY).toBeGreaterThan(200);

  // Keyboard focus onto the hidden file input keeps the page at the control.
  await uploadLabel.locator("input.visually-hidden").focus();
  await page.waitForTimeout(100);
  const afterFocusY = await page.evaluate(() => window.scrollY);
  expect(Math.abs(afterFocusY - beforeScrollY)).toBeLessThan(80);

  // Clicking the label (opening the file chooser) also keeps the page where it was.
  const chooserPromise = page.waitForEvent("filechooser");
  await uploadLabel.click();
  await chooserPromise;
  await page.waitForTimeout(100);
  const afterTapY = await page.evaluate(() => window.scrollY);
  expect(Math.abs(afterTapY - beforeScrollY)).toBeLessThan(80);
});

test("point 6: focused form fields stay clear of floating FormFooter on a 393x659 phone", async ({
  page,
}) => {
  test.setTimeout(120_000);
  page.on("dialog", (dialog) => void dialog.accept());
  await ensureLayoutSignedIn(page);

  await page.setViewportSize({ width: 393, height: 659 });
  const phoneNav = page.getByRole("navigation", { name: "Phone" });

  async function countHiddenFields(
    openForm: () => Promise<void>,
    label: string,
  ) {
    await openForm();
    const footer = page.locator(".form-footer.sticky").first();
    await expect(footer).toBeVisible();
    const fields = page.locator(
      "main form input:visible, main form select:visible, main form textarea:visible",
    );
    const total = await fields.count();
    expect(total, `${label} should have visible form fields`).toBeGreaterThan(
      0,
    );
    let hidden = 0;
    for (let i = 0; i < total; i++) {
      await fields.nth(i).focus();
      await page.waitForTimeout(80);
      // Only a field still covered a second later counts, as a slow machine takes a moment to scroll.
      hidden += await page.evaluate(async () => {
        const covered = () => {
          const active = document.activeElement;
          const f = document.querySelector(".form-footer.sticky");
          if (!active || !f || active.closest(".form-footer")) return false;
          const e = active.getBoundingClientRect();
          const r = f.getBoundingClientRect();
          return e.bottom > r.top + 2 && e.top < r.bottom;
        };
        const until = performance.now() + 1_000;
        while (covered() && performance.now() < until) {
          await new Promise(requestAnimationFrame);
        }
        return covered() ? 1 : 0;
      });
    }
    expect(hidden, `${label}: fields covered by floating FormFooter`).toBe(0);
  }

  await countHiddenFields(async () => {
    await phoneNav.getByRole("button", { name: "More", exact: true }).click();
    await page
      .locator("main")
      .getByRole("button", { name: "Customers", exact: true })
      .click();
    await page.getByRole("button", { name: "Add a customer" }).click();
  }, "Add a customer");

  await countHiddenFields(async () => {
    await phoneNav.getByRole("button", { name: "More", exact: true }).click();
    await page
      .locator("main")
      .getByRole("button", { name: "Mother plants", exact: true })
      .click();
    await page.getByRole("button", { name: "Add a mother plant" }).click();
  }, "Add a mother plant");

  // Wide letters, or a language with longer words, stack the bar's buttons and make it taller.
  const wide = await page.addStyleTag({
    content: ":root { font-family: Verdana, 'DejaVu Sans', sans-serif; }",
  });
  await countHiddenFields(async () => {
    await phoneNav.getByRole("button", { name: "More", exact: true }).click();
    await page
      .locator("main")
      .getByRole("button", { name: "Mother plants", exact: true })
      .click();
    await page.getByRole("button", { name: "Add a mother plant" }).click();
  }, "Add a mother plant, in wide letters");
  // Safari can scroll by itself a moment after a field is chosen, and leave it behind the bar again. On a slow phone
  // that moment is a long one. Once somebody touches the page, it stays where they put it.
  const behindBar = await page.evaluate(async () => {
    const field = document.querySelector<HTMLElement>("main form textarea")!;
    const bar = document.querySelector(".form-footer.sticky")!;
    const frames = async (count: number) => {
      for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame);
    };
    const covered = () =>
      field.getBoundingClientRect().bottom - bar.getBoundingClientRect().top;
    field.blur();
    field.focus();
    await new Promise((resolve) => setTimeout(resolve, 600));
    const putBehind = () => {
      while (covered() < 20 && scrollY > 0) scrollBy(0, -10);
      return covered();
    };
    const atFirst = putBehind();
    await frames(10);
    const after = covered();
    field.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    const byHand = putBehind();
    await frames(10);
    return { atFirst, after, byHand, afterByHand: covered() };
  });
  expect(behindBar.atFirst).toBeGreaterThan(0);
  expect(behindBar.after).toBeLessThanOrEqual(2);
  expect(behindBar.byHand).toBeGreaterThan(0);
  expect(behindBar.afterByHand).toBe(behindBar.byHand);
  await wide.evaluate((style) => (style as Element).remove());

  await countHiddenFields(async () => {
    await phoneNav.getByRole("button", { name: "Record", exact: true }).click();
    await page.getByRole("button", { name: "See all the jobs" }).click();
    await page.getByRole("button", { name: "Add a job" }).click();
  }, "Add a job");
});

test("finishing bars line up with their forms, never show the page through them, and phone tabs fit", async ({
  page,
}) => {
  test.setTimeout(240_000);
  page.on("dialog", (dialog) => void dialog.accept());
  await ensureLayoutSignedIn(page);

  async function show(view: Record<string, unknown>) {
    await page.evaluate((v) => history.replaceState({ view: v }, ""), view);
    await page.reload();
    await expect(page.locator("main h1").first()).toBeVisible();
    await page
      .waitForLoadState("networkidle", { timeout: 5_000 })
      .catch(() => {});
  }

  // How far the bar's first button starts from the column it belongs to, and whether the page shows through behind it.
  const barFaults = () =>
    page.evaluate(() => {
      const bar = document.querySelector<HTMLElement>("main .form-footer");
      if (!bar?.parentElement) return ["there is no finishing bar"];
      const faults: string[] = [];
      const parent = bar.parentElement;
      const column = getComputedStyle(parent);
      const left =
        parent.getBoundingClientRect().left +
        parseFloat(column.borderLeftWidth) +
        parseFloat(column.paddingLeft);
      // With nothing to finish yet, a phone has the message on the left and Cancel beside it.
      const starts = [...bar.querySelectorAll("p, button")]
        .filter((e) => e.getClientRects().length > 0)
        .map((e) => e.getBoundingClientRect().left);
      const off = Math.min(...starts) - left;
      if (Math.abs(off) > 1) faults.push(`it starts ${off}px from the form`);
      const r = bar.getBoundingClientRect();
      const alpha = /rgba\(.*,\s*0\)|transparent/;
      const covers = [
        ...document.querySelectorAll<HTMLElement>(
          "main :is(h2, h3, p, label, input, select, textarea, button, li)",
        ),
      ].find((e) => {
        if (bar.contains(e) || e.getClientRects().length === 0) return false;
        const b = e.getBoundingClientRect();
        return (
          b.width > 1 &&
          b.top < r.bottom - 2 &&
          b.bottom > r.top + 2 &&
          b.left < r.right &&
          b.right > r.left
        );
      });
      if (covers && alpha.test(getComputedStyle(bar).backgroundColor))
        faults.push(
          `"${covers.textContent?.trim().slice(0, 30)}" shows through it`,
        );
      const over =
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth;
      if (over > 0) faults.push(`the page is ${over}px too wide`);
      return faults;
    });

  const tray = { name: "container", label: "C000001" };
  const forms: [string, Record<string, unknown>, RegExp | null][] = [
    ["Print labels on A4", { name: "labelSheets" }, null],
    ["Sold", tray, /^Sold/],
    ["Treated", tray, /^Treated/],
    ["Count", tray, /^Count/],
    ["Lost", tray, /^Lost/],
    ["Move", tray, /^Move/],
    ["Prick out", tray, /^Prick out/],
    [
      "Add a customer",
      { name: "manage", section: "customers" },
      /^Add a customer/,
    ],
    [
      "Add a supplier invoice",
      { name: "manage", section: "purchases" },
      /^Add a supplier invoice/,
    ],
    [
      "New trade invoice",
      { name: "manage", section: "invoices" },
      /^New trade invoice/,
    ],
    [
      "Add invoice or seed",
      { name: "manage", section: "lifecycles" },
      /^Add invoice or seed/,
    ],
  ];

  for (const size of [
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(size);
    for (const [label, view, open] of forms) {
      await show(view);
      if (open) {
        const button = page
          .locator("main")
          .getByRole("button", { name: open })
          .first();
        if (!(await button.isVisible()))
          await page
            .locator("main")
            .getByRole("button", { name: /^More/ })
            .first()
            .click();
        await button.click();
      }
      await expect(
        page
          .locator("main .form-footer")
          .getByRole("button", { name: "Cancel", exact: true }),
        `${label} at ${size.width}px ends with Cancel`,
      ).toHaveCount(1);
      for (const at of ["top", "middle", "end"]) {
        await page.evaluate((where) => {
          const room = document.documentElement.scrollHeight - innerHeight;
          scrollTo(0, where === "top" ? 0 : where === "end" ? room : room / 2);
        }, at);
        await expect
          .poll(barFaults, {
            message: `${label} at ${size.width}px, ${at} of the page`,
            timeout: 5_000,
          })
          .toEqual([]);
      }
    }
  }

  // Where we stand keeps to the phone's width, with its tabs level with the ones on its neighbours.
  await page.setViewportSize({ width: 390, height: 844 });
  const tabTops: number[] = [];
  for (const section of ["where-we-stand", "register"]) {
    await show({ name: "manage", section });
    const tabs = await box(page.locator("main .hub-nav"));
    tabTops.push(tabs.y);
    expect(tabs.width, `${section} tabs`).toBeLessThanOrEqual(390);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390);
  }
  expect(Math.abs(tabTops[0] - tabTops[1])).toBeLessThanOrEqual(4);

  // Every tab on a tray can be read without swiping.
  await show(tray);
  const cutTabs = await page
    .locator("main .tray-tabs button")
    .evaluateAll((tabs) =>
      tabs
        .filter(
          (tab) =>
            tab.getBoundingClientRect().right >
            document.documentElement.clientWidth,
        )
        .map((tab) => tab.textContent?.trim()),
    );
  expect(cutTabs).toEqual([]);

  // Opening a form leaves no empty line in the header where the add button was.
  await show({ name: "manage", section: "mothers" });
  await page.getByRole("button", { name: "Add a mother plant" }).click();
  await expect(page.locator("main .form-footer")).toBeVisible();
  const header = await box(page.locator("main .page-header-row"));
  const title = await box(page.locator("main .page-header-main"));
  expect(header.height - title.height).toBeLessThan(13);
});

test("points 1, 7 and 8: real 200% browser text size keeps bottom bar readable, unsticks FormFooter and wraps Stepper 2x2", async ({
  page,
  browserName,
  baseURL,
}) => {
  test.skip(
    browserName !== "chromium",
    "--blink-settings=defaultFontSize is a Chromium flag",
  );
  test.setTimeout(120_000);
  page.on("dialog", (dialog) => void dialog.accept());
  await ensureLayoutSignedIn(page);

  // Ensure example data exists so we have a tray to open Sold on.
  await sidebar(page, "Settings").click();
  await page.getByRole("button", { name: "Data and backups" }).first().click();
  await expect(page.locator("main .loading-line")).toHaveCount(0);
  const loadExample = page.getByRole("button", { name: "Load example data" });
  if (await loadExample.isVisible().catch(() => false)) {
    await loadExample.click();
    await expect(loadExample).toHaveCount(0, { timeout: 30_000 });
  }

  const storageState = await page.context().storageState();
  const browser200 = await chromium.launch({
    args: ["--blink-settings=defaultFontSize=32"],
  });
  try {
    const context = await browser200.newContext({
      storageState,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      serviceWorkers: "block",
    });
    const p = await context.newPage();
    await p.goto(baseURL ?? "http://localhost:5173");
    await p.waitForSelector(".bottom-nav > button");
    await p.waitForTimeout(400);

    // Point 1: every bottom-bar button keeps both its icon and label visible inside 390px at real 200% text size.
    const navCheck = await p.evaluate(() => {
      const nav = document.querySelector(".bottom-nav")!;
      const buttons = Array.from(
        nav.querySelectorAll<HTMLButtonElement>(":scope > button"),
      );
      return {
        pageWidth: document.documentElement.scrollWidth,
        buttonCount: buttons.length,
        buttons: buttons.map((b) => {
          const br = b.getBoundingClientRect();
          const ir = b
            .querySelector(".bottom-nav-icon")
            ?.getBoundingClientRect();
          const sr = b.querySelector("svg")?.getBoundingClientRect();
          const wr = b
            .querySelector(":scope > span:last-child")
            ?.getBoundingClientRect();
          return {
            text: b.innerText.trim(),
            w: Math.round(br.width),
            h: Math.round(br.height),
            iconW: Math.round(ir?.width ?? 0),
            iconH: Math.round(ir?.height ?? 0),
            svgW: Math.round(sr?.width ?? 0),
            wordsW: Math.round(wr?.width ?? 0),
            wordsH: Math.round(wr?.height ?? 0),
          };
        }),
      };
    });
    expect(navCheck.pageWidth).toBeLessThanOrEqual(390);
    expect(navCheck.buttonCount).toBe(5);
    for (const b of navCheck.buttons) {
      expect(b.w, `bottom bar "${b.text}" width`).toBeGreaterThan(40);
      expect(b.h, `bottom bar "${b.text}" height`).toBeGreaterThanOrEqual(44);
      expect(b.iconW, `bottom bar "${b.text}" icon width`).toBeGreaterThan(15);
      expect(b.svgW, `bottom bar "${b.text}" svg width`).toBeGreaterThan(15);
      expect(b.wordsW, `bottom bar "${b.text}" label width`).toBeGreaterThan(
        10,
      );
      expect(b.wordsH, `bottom bar "${b.text}" label height`).toBeGreaterThan(
        8,
      );
    }

    // Open a tray -> Sold to check Point 7 (unstuck FormFooter) and Point 8 (Stepper 2x2 with 0 overflow).
    await p.evaluate(() => {
      history.replaceState(
        { view: { name: "container", label: "C000001" } },
        "",
      );
    });
    await p.reload();
    await p.waitForSelector("main h1");
    await p.waitForTimeout(400);
    const soldBtn = p
      .locator("main")
      .getByRole("button", { name: /^Sold/ })
      .first();
    if (!(await soldBtn.isVisible().catch(() => false))) {
      const moreAct = p
        .locator("main")
        .getByRole("button", { name: /^More actions/ })
        .first();
      if (await moreAct.isVisible().catch(() => false)) {
        await moreAct.click();
      }
    }
    await soldBtn.click();
    await p.waitForSelector(".stepper-buttons button");
    await p.waitForTimeout(300);

    const soldCheck = await p.evaluate(() => {
      const footer = document.querySelector<HTMLElement>(".form-footer");
      const btns = Array.from(
        document.querySelectorAll<HTMLButtonElement>(".stepper-buttons button"),
      ).map((b) => {
        const r = b.getBoundingClientRect();
        return {
          x: Math.round(r.left),
          y: Math.round(r.top),
          right: Math.round(r.right),
        };
      });
      return {
        pageWidth: document.documentElement.scrollWidth,
        footerPos: footer ? getComputedStyle(footer).position : "none",
        btns,
      };
    });
    expect(soldCheck.pageWidth).toBeLessThanOrEqual(390);
    expect(soldCheck.footerPos).toBe("static");
    expect(soldCheck.btns).toHaveLength(4);
    expect(
      Math.abs(soldCheck.btns[0].y - soldCheck.btns[1].y),
    ).toBeLessThanOrEqual(2);
    expect(soldCheck.btns[2].y).toBeGreaterThan(soldCheck.btns[0].y + 20);
    for (const b of soldCheck.btns) {
      expect(b.right).toBeLessThanOrEqual(390);
    }
    const cancel = p.getByRole("button", { name: "Cancel" });
    await cancel.scrollIntoViewIfNeeded();
    await expect(cancel).toBeVisible();
    await context.close();
  } finally {
    await browser200.close();
  }
});

// The test browsers hide their scrollbars, so this one shows them. A page that got narrower as it grew left words
// hanging out of the bottom of the cards on Record work in Safari.
test("the page keeps its width when it grows long enough to scroll", async ({
  page,
  baseURL,
}) => {
  await ensureLayoutSignedIn(page);
  const storageState = await page.context().storageState();
  const withScrollbars = await chromium.launch({
    ignoreDefaultArgs: ["--hide-scrollbars"],
  });
  try {
    const context = await withScrollbars.newContext({
      storageState,
      viewport: { width: 1400, height: 3000 },
      serviceWorkers: "block",
      ignoreHTTPSErrors: true,
    });
    const p = await context.newPage();
    await p.goto(baseURL ?? "http://localhost:5173");
    await sidebar(p, "Jobs").click();
    await expect(p.locator("main .loading-line")).toHaveCount(0);

    const sizes = () =>
      p.evaluate(() => ({
        main: document.querySelector("main")!.getBoundingClientRect().width,
        scrolls:
          document.documentElement.scrollHeight >
          document.documentElement.clientHeight,
        scrollbar: innerWidth - document.documentElement.clientWidth,
      }));
    const short = await sizes();
    expect(short.scrolls, "the page starts without a scrollbar").toBe(false);

    await p.evaluate(() => {
      const more = document.createElement("div");
      more.style.height = "4000px";
      document.querySelector("main")!.append(more);
    });
    const long = await sizes();
    expect(long.scrolls).toBe(true);
    expect(long.scrollbar, "the scrollbar takes up room").toBeGreaterThan(0);
    expect(long.main).toBe(short.main);

    // With a scrollbar showing, the + New menu still lines up with its button.
    const button = p.locator(".topbar").getByRole("button", { name: /New/ });
    await button.click();
    const [buttonBox, menuBox] = await Promise.all([
      box(button),
      box(p.locator(".new-menu:popover-open")),
    ]);
    expectWithinPixel(menuBox.x + menuBox.width, buttonBox.x + buttonBox.width);
  } finally {
    await withScrollbars.close();
  }
});
