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
  await expect(table.getByRole("columnheader").nth(5)).toContainText(
    "Cost before VAT",
  );
  await expect(
    table.locator("strong", { hasText: "£40.00 so far" }),
  ).toBeVisible();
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
    page.getByText("Trade invoices and purchases exclude VAT.", {
      exact: false,
    }),
  ).toBeVisible();

  const kpis = page.locator(".money-kpis .stat-tile");
  await expect(kpis).toHaveCount(4);
  await expect(kpis.nth(0)).toContainText("£1,500.00");
  await expect(kpis.nth(1)).toContainText("£1,000.00");
  await expect(kpis.nth(2)).toContainText("£360.00");
  await expect(kpis.nth(2)).toContainText("2 unpaid supplier bills");
  await expect(kpis.nth(3)).toContainText("£144.00");
  await expect(kpis.nth(3)).toContainText("1 unpaid customer invoice");

  // SVG chart, milestones and interactive month inspector.
  const chart = page.getByRole("group", {
    name: "Sales and purchases by month",
  });
  await expect(chart).toBeVisible();
  await expect(chart).toContainText("Season low: -£600.00");
  await expect(chart).toContainText("Back to zero or above:");

  const inspector = page.locator(".month-inspector");
  await expect(inspector).toContainText("Running net");
  const initialMonth = await inspector
    .locator(".inspector-title strong")
    .textContent();
  await button(page, "Previous month").click();
  await expect(inspector.locator(".inspector-title strong")).not.toHaveText(
    initialMonth!,
  );
  // Slot index 4 is delta -7 (-£400.00); ArrowRight moves to index 5 (delta -6, Season low -£600.00).
  await chart.locator(".month-slot").nth(4).click();
  await expect(inspector).toContainText("-£400.00");
  await chart.locator(".month-slot").nth(4).focus();
  await page.keyboard.press("ArrowRight");
  await expect(inspector).toContainText("-£600.00");
  await expect(inspector).toContainText("Season low");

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
    page.getByRole("group", { name: "Sales and purchases by month" }),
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
