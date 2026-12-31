import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const pair = (withVat: number, beforeVat: number) => ({ withVat, beforeVat });

const money = (started: string) => ({
  counts: "WithVat",
  vatRegistered: false,
  totals: {
    taken: pair(1024.5, 1024.5),
    spent: pair(312.4, 260.33),
    made: pair(712.1, 764.17),
    lost: pair(38.2, 31.83),
    complete: false,
  },
  unanswered: started === "All" ? 12 : 2,
  notKnown: 3,
  plants: [
    {
      plantId: "0193a6f0-0000-7000-8000-0000000000a1",
      commonName: "Lavender",
      variety: "Hidcote",
      batches: 2,
      sold: 10,
      takings: pair(124, 124),
      unbatched: pair(84, 84),
      cost: pair(40, 33.33),
      complete: false,
      profit: null,
      each: pair(0.8, 0.67),
      lostValue: pair(1.14, 0.95),
    },
  ],
  byYear: [
    {
      name: "2026",
      takings: pair(124, 124),
      cost: pair(40, 33.33),
      complete: false,
      profit: null,
    },
  ],
  bySupplier: [],
  till: { taken: 2410, fromTrays: pair(1630, 1630) },
});

/** Stands in for the server: the owner signed in, the growing figures empty, and the money figures asked for. */
async function standIn(page: Page, asked: string[]) {
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;

    if (path === "/api/figures/money") {
      const started = url.searchParams.get("started") ?? "ThisYear";
      asked.push(started);
      await route.fulfill({ json: money(started) });
      return;
    }

    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/figures": {
        plants: [],
        losses: [],
        bySupplier: [],
        byPlace: [],
        bySeason: [],
      },
      "/api/money/summary": { months: [], owed: 0, owedToUs: 0 },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
}

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test("the owner sees what the plants cost and made, and goes on to fill in the costs", async ({
  page,
}) => {
  const asked: string[] = [];
  await standIn(page, asked);
  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Figures").click();

  await expect(
    page.getByRole("heading", { name: "What the plants cost and made" }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "The nursery isn't registered for VAT, so the VAT on what it buys can't be claimed back.",
      { exact: false },
    ),
  ).toBeVisible();
  await expect(
    page.getByText("spent so far on what went into them"),
  ).toBeVisible();
  await expect(page.getByText("£260.33 before VAT")).toBeVisible();
  await expect(
    page.getByText(
      "2 batches have no cost yet, so the figures for their plants are incomplete.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "3 batches are left out of the cost and profit because nobody knows what they cost. What they took is still counted.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "The till took £2,410.00 this year. Sales recorded from trays came to £1,630.00 in the same time.",
    ),
  ).toBeVisible();

  // On a phone, a card for each plant, with what's missing said in words.
  const card = page.locator(".card", {
    has: page.getByRole("heading", { name: "Lavender 'Hidcote'" }),
  });
  await expect(card.getByText("£40.00 so far").first()).toBeVisible();
  await expect(card.getByText("Not known yet")).toBeVisible();
  await expect(
    card.getByText(
      "£84.00 of these takings is from plants sold without saying which batch, so it's in the plant's takings but not in any batch's.",
    ),
  ).toBeVisible();
  await expectAccessible(page, "Figures, money");

  await button(page, "All of them").click();
  await expect(
    page.getByText("12 batches have no cost yet", { exact: false }),
  ).toBeVisible();
  await expect(button(page, "All of them")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(asked).toEqual(["ThisYear", "All"]);
  await expect(
    page.getByRole("link", { name: "Download these figures (CSV)" }),
  ).toHaveAttribute("href", "/api/figures/money.csv?started=All");

  await button(page, "Go to Costs to fill in").click();
  await expect(
    page.getByRole("heading", { name: "Costs to fill in" }),
  ).toBeVisible();
});

test("Money links to Figures once through its tab", async ({ page }) => {
  await standIn(page, []);
  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Money").click();
  await expect(button(page, "Go to Figures")).toHaveCount(0);
  await button(page, "Figures").click();

  await expect(
    page.getByRole("heading", { name: "What the plants cost and made" }),
  ).toBeVisible();
});

test("on a desk the plants are a table with the cost that counts in bold", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await standIn(page, []);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Money and figures" })
    .click();
  await page
    .getByRole("navigation", { name: "Money and figures" })
    .getByRole("button", { name: "Figures" })
    .click();

  const table = page.getByRole("table", {
    name: "What each plant cost and made",
  });
  await expect(table).toBeVisible();
  await expect(table.getByRole("columnheader").nth(4)).toContainText(
    "Cost with VAT",
  );
  await expect(table.getByRole("columnheader").nth(7)).toContainText(
    "Lost plants had cost",
  );
  await expect(
    table.locator("strong", { hasText: "£40.00 so far" }),
  ).toBeVisible();
  await expect(table.locator("tbody")).toContainText(/ex VAT\s+£/);
  await expect(
    page.getByText(
      "£84.00 of the takings for Lavender 'Hidcote' is from plants sold without saying which batch",
      { exact: false },
    ),
  ).toBeVisible();
  await expectAccessible(page, "Figures, money on a desk");

  // The logo and name take you back to Record work.
  await button(page, "Hortiplanner, go to Record work").click();
  await expect(page.getByLabel("Scan a label")).toBeVisible();
});

test("on a phone Costs to fill in isn't in More", async ({ page }) => {
  await standIn(page, []);
  await page.goto("/");
  await button(page, "More").click();
  await expect(button(page, "Figures")).toBeVisible();
  await expect(button(page, "Costs to fill in")).toHaveCount(0);
  await button(page, "Figures").click();
  await expect(
    page.getByRole("heading", { name: "What the plants cost and made" }),
  ).toBeVisible();
});

function shiftMonth(date: Date, deltaMonths: number): string {
  const shifted = new Date(
    date.getFullYear(),
    date.getMonth() + deltaMonths,
    1,
  );
  return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, "0")}`;
}

async function standInSeasonalLedger(page: Page) {
  const now = new Date();
  const months = [
    {
      delta: 0,
      income: 120,
      incomeNet: 100,
      seed: 0,
      plants: 0,
      sundries: 0,
      vatRate: 1.2,
    },
    {
      delta: -1,
      income: 180,
      incomeNet: 150,
      seed: 0,
      plants: 0,
      sundries: 0,
      vatRate: 1.2,
    },
    {
      delta: -2,
      income: 240,
      incomeNet: 200,
      seed: 50,
      plants: 0,
      sundries: 0,
      vatRate: 1.2,
    },
    {
      delta: -3,
      income: 420,
      incomeNet: 350,
      seed: 0,
      plants: 50,
      sundries: 0,
      vatRate: 1.2,
    },
    {
      delta: -4,
      income: 300,
      incomeNet: 250,
      seed: 0,
      plants: 0,
      sundries: 50,
      vatRate: 1.2,
    },
    {
      delta: -5,
      income: 360,
      incomeNet: 300,
      seed: 50,
      plants: 0,
      sundries: 50,
      vatRate: 1.2,
    },
    {
      delta: -6,
      income: 60,
      incomeNet: 50,
      seed: 0,
      plants: 100,
      sundries: 150,
      vatRate: 1.2,
    },
    {
      delta: -7,
      income: 120,
      incomeNet: 100,
      seed: 100,
      plants: 200,
      sundries: 200,
      vatRate: 1.2,
    },
    {
      delta: -14,
      income: 240,
      incomeNet: 200,
      seed: 50,
      plants: 0,
      sundries: 50,
      vatRate: 1.2,
    },
  ].map((entry) => {
    const spendingNet = entry.seed + entry.plants + entry.sundries;
    const spending = Math.round(spendingNet * entry.vatRate * 100) / 100;
    return {
      month: shiftMonth(now, entry.delta),
      income: entry.income,
      spending,
      incomeNet: entry.incomeNet,
      spendingNet,
      spendingByKind: {
        seed: Math.round(entry.seed * entry.vatRate * 100) / 100,
        plants: Math.round(entry.plants * entry.vatRate * 100) / 100,
        sundries: Math.round(entry.sundries * entry.vatRate * 100) / 100,
      },
      spendingByKindNet: {
        seed: entry.seed,
        plants: entry.plants,
        sundries: entry.sundries,
      },
    };
  });

  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1,
  );
  const yesterdayIso = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

  const takings = [
    {
      id: "0193a6f0-0000-7000-8000-000000000101",
      takenOn: yesterdayIso,
      amount: 100,
      notes: "Gate till",
    },
  ];

  const summary = {
    months,
    owed: 360,
    owedToUs: 144,
    owedNet: 300,
    owedToUsNet: 120,
    unpaidPurchases: 2,
    unpaidInvoices: 1,
    vatRegistered: true,
  };

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;

    if (path === "/api/money/summary") {
      await route.fulfill({ json: summary });
      return;
    }

    if (path === "/api/money/takings" && request.method() === "GET") {
      await route.fulfill({ json: takings });
      return;
    }

    if (path === "/api/money/takings" && request.method() === "POST") {
      const body = request.postDataJSON() as {
        takenOn: string;
        amount: number;
        notes?: string | null;
      };
      const id = `0193a6f0-0000-7000-8000-00000000010${takings.length + 1}`;
      takings.unshift({
        id,
        takenOn: body.takenOn,
        amount: body.amount,
        notes: body.notes ?? "",
      });
      const monthKey = body.takenOn.slice(0, 7);
      const found = months.find((item) => item.month === monthKey);
      if (found) {
        found.income += body.amount;
        found.incomeNet += body.amount;
      }
      await route.fulfill({ status: 201, json: { id } });
      return;
    }

    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/figures": {
        plants: [],
        losses: [],
        bySupplier: [],
        byPlace: [],
        bySeason: [],
      },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
}

test("Money shows the seasonal ledger on a desk with VAT switching, chart inspector, spending mix and takings form", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await standInSeasonalLedger(page);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Money and figures" })
    .click();

  await expect(
    page.getByRole("heading", { name: "Money", exact: true }),
  ).toBeVisible();

  // Default VAT mode when VAT registered is Excluding VAT.
  await expect(button(page, "Excluding VAT")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(
    page.getByText("Trade invoices and supplier invoices exclude VAT.", {
      exact: false,
    }),
  ).toBeVisible();

  const kpis = page.locator(".money-kpis .stat-tile");
  await expect(kpis).toHaveCount(4);
  await expect(kpis.nth(0)).toContainText("£1,500.00");
  await expect(kpis.nth(1)).toContainText("£1,000.00");
  await expect(kpis.nth(2)).toContainText("£360.00");
  await expect(kpis.nth(2)).toContainText("2 supplier invoices");
  await expect(kpis.nth(3)).toContainText("£144.00");
  await expect(kpis.nth(3)).toContainText("1 trade invoice");

  // SVG chart, milestones and interactive month inspector.
  const chart = page.getByRole("group", {
    name: "Income and spending by month",
  });
  await expect(chart).toBeVisible();
  const key = page.getByRole("list", { name: "Chart legend" });
  await expect(key).toContainText("Lowest point: -£600.00");
  await expect(key).toContainText("Back to zero or above:");

  const inspector = page.locator(".month-inspector");
  await expect(inspector).toContainText("Running total");
  const initialMonth = await inspector
    .locator(".inspector-title strong")
    .textContent();
  await button(page, "Previous month").click();
  await expect(inspector.locator(".inspector-title strong")).not.toHaveText(
    initialMonth!,
  );
  // Slot index 4 is delta -7 (-£400.00); ArrowRight moves to index 5 (delta -6, Lowest point -£600.00).
  await chart.locator(".month-slot").nth(4).click();
  await expect(inspector).toContainText("-£400.00");
  await chart.locator(".month-slot").nth(4).focus();
  await page.keyboard.press("ArrowRight");
  await expect(inspector).toContainText("-£600.00");
  await expect(inspector).toContainText("Lowest point");

  // VAT switching updates KPIs and VAT explanation.
  await button(page, "Including VAT").click();
  await expect(button(page, "Including VAT")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(kpis.nth(0)).toContainText("£1,800.00");
  await expect(kpis.nth(1)).toContainText("£1,200.00");
  await expect(kpis.nth(2)).toContainText("£360.00");
  await expect(kpis.nth(3)).toContainText("£144.00");
  await button(page, "Excluding VAT").click();

  // Period switching updates active view and All time includes older months.
  await button(page, "This calendar year").click();
  await expect(button(page, "This calendar year")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await button(page, "All time").click();
  await expect(button(page, "All time")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(kpis.nth(0)).toContainText("£1,700.00");
  await button(page, "Last 12 months").click();

  // Spending mix and Monthly ledger show 6 rows initially, then expand to 12.
  const mix = page.locator(".spending-mix");
  await expect(mix).toContainText("Compost, pots and sundries");
  await expect(mix).toContainText("£450.00 (45%)");
  await expect(mix).toContainText("Bought-in plants");
  await expect(mix).toContainText("£350.00 (35%)");
  await expect(mix).toContainText("Seeds");
  await expect(mix).toContainText("£200.00 (20%)");

  const ledgerTable = page.getByRole("table", { name: "Monthly ledger" });
  await expect(ledgerTable.locator("tbody tr")).toHaveCount(6);
  await button(page, "Show all months").click();
  await expect(ledgerTable.locator("tbody tr")).toHaveCount(12);
  await expect(button(page, "Show recent 6 months")).toBeVisible();

  await expectAccessible(page, "Money seasonal ledger on a desk");

  // Toggle inline Add a day's takings drawer and save a day's takings.
  await button(page, "Add a day's takings").click();
  await expect(
    page.getByRole("heading", { name: "Add a day's takings" }),
  ).toBeVisible();
  await page.getByLabel("Amount taken (£)").fill("45.50");
  await page.getByLabel("Notes").fill("Saturday stall");
  await button(page, "Save takings").click();

  await expect(
    page.getByRole("heading", { name: "Add a day's takings" }),
  ).toHaveCount(0);
  const recentTable = page.getByRole("table", { name: "Recent takings" });
  await expect(recentTable).toContainText("Saturday stall");
  await expect(recentTable).toContainText("£45.50");
});

test("on a phone the seasonal ledger stacks cleanly, switches periods and saves takings", async ({
  page,
}) => {
  await standInSeasonalLedger(page);
  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Money").click();

  await expect(
    page.getByRole("heading", { name: "Money", exact: true }),
  ).toBeVisible();
  const balances = page.locator(".money-kpis .stat-tile");
  await expect(balances).toHaveCount(4);
  await expect(page.getByText(/their VAT split is unknown/)).toBeVisible();
  for (const option of [
    "Including VAT",
    "Excluding VAT",
    "All time",
    "Last 12 months",
  ]) {
    await button(page, option).click();
    await expect(balances.nth(2)).toContainText("£360.00");
    await expect(balances.nth(3)).toContainText("£144.00");
  }
  await expect(
    page.getByRole("group", { name: "Income and spending by month" }),
  ).toBeVisible();
  await expect(page.locator(".spending-mix")).toContainText(
    "Compost, pots and sundries",
  );

  const mobileLedger = page.locator(".ledger-mobile-list li");
  await expect(mobileLedger).toHaveCount(6);
  await button(page, "Show all months").click();
  await expect(mobileLedger).toHaveCount(12);

  await expectAccessible(page, "Money seasonal ledger on a phone");

  await button(page, "Add a day's takings").click();
  await page.getByLabel("Amount taken (£)").fill("72.25");
  await page.getByLabel("Notes").fill("Sunday gate");
  await button(page, "Save takings").click();

  await expect(
    page.getByRole("heading", { name: "Add a day's takings" }),
  ).toHaveCount(0);
  await expect(page.locator(".recent-takings")).toContainText("Sunday gate");
  await expect(page.locator(".recent-takings")).toContainText("£72.25");
});

test("an upright tablet shows the five newest takings, with their amounts in line", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await standInSeasonalLedger(page);
  await page.route("**/api/money/takings", (route) =>
    route.fulfill({
      json: Array.from({ length: 8 }, (_, index) => ({
        id: `taking-${index}`,
        takenOn: `2026-0${8 - index}-1${index}`,
        amount: 10 ** (index % 4) + 0.5,
        notes: index % 2 ? "Market stall" : "",
      })),
    }),
  );
  await page.goto("/");
  await button(page, "More").click();
  await button(page, "Money").click();

  const amounts = page.locator(".recent-takings .taking-amount");
  await expect(amounts).toHaveCount(5);
  const rights = await amounts.evaluateAll((all) =>
    all.map((one) => Math.round(one.getBoundingClientRect().right)),
  );
  expect(new Set(rights).size).toBe(1);
});

test("Survival by place shows Counted +/− and fits without sideways scroll at 390px and 360px", async ({
  page,
}) => {
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/figures/money": money("ThisYear"),
      "/api/figures": {
        plants: [
          {
            plantId: "p-1",
            commonName: "Foxglove",
            variety: "Dalmatian",
            started: 100,
            lost: 0,
            adjusted: -90,
            alive: 10,
            germinationRate: 0.9,
            survivalRate: 0.1,
            germinationApproximate: false,
            sold: 0,
            growingNow: 10,
          },
        ],
        losses: [],
        bySupplier: [
          {
            name: "Meadowbank Seeds",
            started: 100,
            lost: 0,
            adjusted: -90,
            germinationRate: 0.9,
            survivalRate: 0.1,
            germinationApproximate: false,
          },
        ],
        byPlace: [
          {
            name: "Propagation House",
            started: 100,
            lost: 0,
            adjusted: -90,
            germinationRate: 0.9,
            survivalRate: 0.1,
            germinationApproximate: false,
          },
        ],
        bySeason: [
          {
            name: "2026-04",
            started: 100,
            lost: 0,
            adjusted: -90,
            germinationRate: 0.9,
            survivalRate: 0.1,
            germinationApproximate: false,
          },
        ],
      },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });

  for (const width of [390, 360]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await button(page, "More").click();
    await button(page, "Figures").click();

    const placeCard = page.locator("section.card", {
      has: page.getByRole("heading", { name: "Survival by place" }),
    });
    await placeCard.locator("summary").click();
    const list = placeCard.locator(".breakdown-list");
    await expect(list).toBeVisible();
    await expect(list).toContainText("Propagation House");
    await expect(list).toContainText("Arrived");
    await expect(list).toContainText("100");
    await expect(list).toContainText("Survival");
    await expect(list).toContainText("10%");
    await expect(list).toContainText("Lost there");
    await expect(list).toContainText("Counted +/−");
    await expect(list).toContainText("-90");

    const overflow = await page.evaluate(() => ({
      doc:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
      cards: [...document.querySelectorAll("section.card")].map(
        (el) => el.scrollWidth - el.clientWidth,
      ),
    }));
    expect(overflow.doc, `document overflow at ${width}px`).toBeLessThanOrEqual(
      0,
    );
    for (const cardDiff of overflow.cards) {
      expect(cardDiff, `card overflow at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});

test("bar charts with long names and £6,529.75 stat tiles stay visible without sideways scroll at 360px, 390px and 1280px", async ({
  page,
}) => {
  const longPlace = "Very Long Propagation Greenhouse North Wing Extension";
  const longSupplier =
    "Very Long Specialist Horticultural Seed Supplies Limited";

  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/figures/money": {
        ...money("ThisYear"),
        totals: {
          taken: pair(6529.75, 5441.46),
          spent: pair(1842.3, 1535.25),
          made: pair(4687.45, 3906.21),
          lost: pair(128.4, 107.0),
          complete: true,
        },
        bySupplier: [
          {
            name: longSupplier,
            takings: pair(6529.75, 5441.46),
            cost: pair(1842.3, 1535.25),
            complete: true,
            profit: pair(4687.45, 3906.21),
          },
        ],
      },
      "/api/figures": {
        plants: [
          {
            plantId: "p-1",
            commonName: "Agapanthus",
            variety: "Headbourne",
            started: 100,
            lost: 15,
            adjusted: 0,
            alive: 85,
            germinationRate: 0.9,
            survivalRate: 0.85,
            germinationApproximate: false,
            sold: 50,
            growingNow: 35,
          },
        ],
        losses: [],
        bySupplier: [
          {
            name: longSupplier,
            started: 100,
            lost: 15,
            adjusted: 0,
            germinationRate: 0.9,
            survivalRate: 0.85,
            germinationApproximate: false,
          },
        ],
        byPlace: [
          {
            name: longPlace,
            started: 100,
            lost: 15,
            adjusted: 0,
            germinationRate: 0.9,
            survivalRate: 0.85,
            germinationApproximate: false,
          },
        ],
        bySeason: [
          {
            name: "2026-04",
            started: 100,
            lost: 15,
            adjusted: 0,
            germinationRate: 0.9,
            survivalRate: 0.85,
            germinationApproximate: false,
          },
        ],
      },
    };
    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });

  for (const viewport of [
    { width: 360, height: 800 },
    { width: 390, height: 844 },
    { width: 1280, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    if (viewport.width >= 1000) {
      await page.getByRole("button", { name: /Money and figures/i }).click();
      await button(page, "Figures").click();
    } else {
      await button(page, "More").click();
      await button(page, "Figures").click();
    }

    await expect(
      page.getByRole("heading", { name: "Survival by place" }),
    ).toBeVisible();
    await expect(page.getByText("£6,529.75").first()).toBeVisible();

    const layout = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const docOverflow = document.documentElement.scrollWidth - vw;
      const clippedTiles: string[] = [];
      for (const tile of document.querySelectorAll<HTMLElement>(".stat-tile")) {
        const strong = tile.querySelector<HTMLElement>("strong");
        if (!strong) continue;
        const tr = tile.getBoundingClientRect();
        const sr = strong.getBoundingClientRect();
        if (
          sr.right > tr.right + 1 ||
          strong.scrollWidth > strong.clientWidth + 1
        ) {
          clippedTiles.push(
            `${strong.textContent?.trim()}: right=${Math.round(sr.right)}/${Math.round(tr.right)} scroll=${strong.scrollWidth}/${strong.clientWidth}`,
          );
        }
      }
      const clippedBars: string[] = [];
      for (const dd of document.querySelectorAll<HTMLElement>(".bar-list dd")) {
        const dr = dd.getBoundingClientRect();
        const card = dd.closest<HTMLElement>("section.card");
        const cr = card?.getBoundingClientRect() ?? dr;
        const walker = document.createTreeWalker(dd, NodeFilter.SHOW_TEXT);
        let textNode: Node | null;
        let textWidth = 0;
        let textRight = 0;
        while ((textNode = walker.nextNode())) {
          if (!textNode.textContent?.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(textNode);
          const rr = range.getBoundingClientRect();
          textWidth += rr.width;
          textRight = Math.max(textRight, rr.right);
        }
        if (
          textWidth < 10 ||
          textRight > cr.right + 1 ||
          textRight > vw + 1 ||
          dr.width < 40
        ) {
          clippedBars.push(
            `${dd.textContent?.trim()}: w=${Math.round(textWidth)} right=${Math.round(textRight)} cardRight=${Math.round(cr.right)} ddW=${Math.round(dr.width)}`,
          );
        }
      }
      return { docOverflow, clippedTiles, clippedBars };
    });

    expect(
      layout.docOverflow,
      `document overflow at ${viewport.width}px`,
    ).toBeLessThanOrEqual(0);
    expect(
      layout.clippedTiles,
      `clipped stat tiles at ${viewport.width}px`,
    ).toEqual([]);
    expect(
      layout.clippedBars,
      `clipped bar values at ${viewport.width}px`,
    ).toEqual([]);
  }
});
