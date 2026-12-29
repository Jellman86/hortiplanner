import type { Locator, Page } from "@playwright/test";
import { help as helpCopy } from "../src/lib/i18n/locales/en/help";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

async function standIn(page: Page) {
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;

    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Sam Fielding",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/settings/features": [
        "Climate",
        "PlacesMap",
        "Passports",
        "MotherPlants",
        "Jobs",
        "Invoices",
        "Purchases",
        "BatchPhotos",
        "Assistant",
        "Costs",
        "TraySales",
        "BenchStations",
      ].map((feature) => ({ feature, on: true })),
      "/api/assistant/status": {
        canAsk: true,
        readsImages: false,
        savesConversations: true,
      },
      "/api/alerts": [],
      "/api/events/recent": [],
      "/api/production": [],
      "/api/money/summary": { months: [], owed: 0, owedToUs: 0 },
      "/api/suppliers": [
        {
          id: "01940000-0000-7000-8000-000000000031",
          name: "Meadow Seed Co",
          supplies: "Herb and perennial seed",
          passportRegistrationNumber: "GB 77777",
          otherRegistrations: null,
          contactName: "Pat",
          phone: null,
          email: null,
          address: null,
          accountReference: null,
          notes: null,
          typicalLeadTimeDays: 3,
          hasLogo: false,
          totalSpend: 42.5,
          purchaseCount: 1,
          lastPurchaseOn: "2026-10-12",
          archived: false,
        },
      ],
      "/api/purchases": [
        {
          id: "01940000-0000-7000-8000-000000000041",
          supplierId: "01940000-0000-7000-8000-000000000031",
          supplierName: "Meadow Seed Co",
          supplierHasLogo: false,
          purchasedOn: "2026-10-12",
          reference: "INV-101",
          paidOn: null,
          voided: false,
          lines: [
            {
              id: "01940000-0000-7000-8000-000000000042",
              description: "Lavender Hidcote seed",
              quantity: 2,
              netCost: 42.5,
              vat: 0,
              kind: "Seed",
              batchCount: 0,
              seedStockId: "01940000-0000-7000-8000-000000000051",
            },
          ],
          receipts: [],
        },
      ],
      "/api/lifecycles": [
        {
          kind: "batch",
          id: "01940000-0000-7000-8000-000000000003",
          title: "Courgette",
          variety: "Romanesco",
          botanicalName: "Cucurbita pepo",
          plantId: "01940000-0000-7000-8000-000000000010",
          hasPhoto: false,
          stage: "Sown",
          source: "SeedLot",
          supplierId: null,
          supplierName: null,
          purchaseId: null,
          purchaseReference: null,
          purchasedOn: null,
          sourceReference: null,
          originCountry: "GB",
          sowBy: null,
          hasPurchaseLink: false,
          hasProvenanceGap: true,
          provenanceGapReason: "MissingInvoice",
          passportReady: false,
          provenanceComplete: false,
          isFinished: false,
          seedInitialAmount: null,
          seedRemainingAmount: null,
          seedUnit: null,
          seedsPerPacket: null,
          batchCount: 1,
          containerCount: 1,
          growingNow: 25,
          germinatedTotal: 0,
          lostTotal: 0,
          soldTotal: 0,
          notCounted: false,
          totalCost: null,
          unitCost: null,
          traceabilityCodes: ["B000149"],
          containerLabels: ["C000094"],
          startedAt: "2026-11-30T00:00:00Z",
          latestActivityAt: "2026-11-30T09:00:00Z",
        },
      ],
      "/api/passport-register": {
        operator: {
          nurseryName: "Croft View Nursery",
          registrationNumber: "123456",
          authorisationRenewsOn: "2027-04-01",
        },
        from: "2023-12-06",
        to: "2026-12-06",
        issued: [],
        received: [],
        examinations: [],
      },
    };

    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
}

async function expectInsideViewport(
  locator: Locator,
  width: number,
  height: number,
) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(height + 1);
}

const sidebar = (page: Page) => page.getByRole("navigation", { name: "Main" });

test("desktop tooltips and nursery pathway guide work cleanly via hover, keyboard focus, and Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await standIn(page);
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible();

  const tooltip = page.getByRole("tooltip");

  // Hovering sidebar hubs shows plain-English tooltips without changing exact button names.
  for (const [label, expectedText] of [
    ["Production", helpCopy.sidebar.production],
    ["Buying", helpCopy.sidebar.buying],
    ["Plant passports", helpCopy.sidebar.passports],
  ] as const) {
    const button = sidebar(page).getByRole("button", {
      name: label,
      exact: true,
    });
    await button.hover();
    await expect(tooltip).toHaveText(expectedText);
    await expectInsideViewport(tooltip, 1280, 900);
    await expect(button).toHaveAttribute("aria-describedby", "hp-tooltip");
    await page.mouse.move(10, 10);
    await expect(tooltip).toBeHidden();
    await expect(button).not.toHaveAttribute("aria-describedby", /.+/);
  }

  // Keyboard focusing topbar buttons reveals tooltips immediately and Escape dismisses them.
  const topbar = page.locator(".topbar");
  await expect(
    topbar.getByRole("button", { name: "Ask Hortiplanner", exact: true }),
  ).toBeVisible();

  for (const [label, expectedText] of [
    ["Search", helpCopy.topbar.search],
    ["+ New", helpCopy.topbar.new],
    ["Ask Hortiplanner", helpCopy.topbar.ask],
  ] as const) {
    const button = topbar.getByRole("button", { name: label, exact: true });
    await button.focus();
    await expect(tooltip).toHaveText(expectedText);
    await expectInsideViewport(tooltip, 1280, 900);
    await expect(button).toHaveAttribute("aria-describedby", "hp-tooltip");
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
    await expect(button).not.toHaveAttribute("aria-describedby", /.+/);
  }

  // Production keeps exact button names while adding HelpTip support.
  await sidebar(page)
    .getByRole("button", { name: "Production", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Missing details (1)",
      exact: true,
    }),
  ).toBeVisible();
  const gapHelp = page.getByRole("button", {
    name: "Explain Missing details",
    exact: true,
  });
  await gapHelp.click();
  await expect(tooltip).toHaveText(helpCopy.terms.provenanceGaps);
  await expectInsideViewport(tooltip, 1280, 900);
  await gapHelp.click();
  await expect(tooltip).toBeHidden();
  await expectAccessible(page, "Production tooltips (desktop)");

  // Plant health register exposes HelpTips cleanly.
  await sidebar(page)
    .getByRole("button", { name: "Plant passports", exact: true })
    .click();
  await page
    .getByRole("navigation", { name: "Plant passports" })
    .getByRole("button", { name: "Plant health register", exact: true })
    .click();
  const operatorHelp = page.getByRole("button", {
    name: "Explain APHA operator registration",
    exact: true,
  });
  await operatorHelp.click();
  await expect(tooltip).toHaveText(helpCopy.terms.operatorRegistration);
  await expectInsideViewport(tooltip, 1280, 900);
  await operatorHelp.click();
  await expectAccessible(page, "Plant health register tooltips (desktop)");
});

test("a closed sidebar's tips give the name first and leave the other buttons in view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await standIn(page);
  await page.goto("/");
  await page
    .locator(".sidebar")
    .getByRole("button", { name: "Collapse sidebar" })
    .click();

  const button = sidebar(page).getByRole("button", {
    name: "Plants",
    exact: true,
  });
  await button.hover();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toHaveText(`Plants ${helpCopy.sidebar.plants}`);
  const [tip, bar] = [
    (await tooltip.boundingBox())!,
    (await button.boundingBox())!,
  ];
  expect(tip.x).toBeGreaterThanOrEqual(bar.x + bar.width);
  await expectInsideViewport(tooltip, 1280, 900);
  await expectAccessible(page, "Closed sidebar tooltip");
});

test("a press never leaves a tip over what it opened, and a key press still shows one", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    hasTouch: true,
  });
  const page = await context.newPage();
  await standIn(page);
  await page.goto("/");
  const tooltip = page.getByRole("tooltip");
  const plants = sidebar(page).getByRole("button", {
    name: "Plants",
    exact: true,
  });
  // A phone can move focus to the button well after the tap.
  const focusAgain = () =>
    plants.evaluate((button: HTMLElement) => {
      button.blur();
      button.focus();
    });
  await plants.tap();
  await expect(
    page.getByRole("heading", { name: "Plants", exact: true }),
  ).toBeVisible();
  await focusAgain();
  await expect(tooltip).toHaveCount(0);

  await page.keyboard.press("Shift");
  await focusAgain();
  await expect(tooltip).toHaveText(helpCopy.sidebar.plants);
  await context.close();
});

test("a long tip can be read to its end on a phone held sideways, and is read out when it opens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 740, height: 220 });
  await standIn(page);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Plant health register", exact: true })
    .click();
  const help = page.getByRole("button", {
    name: "Explain the plant health register",
    exact: true,
  });
  await help.click();
  const tooltip = page.getByRole("tooltip");
  await expectInsideViewport(tooltip, 740, 220);
  await expect(page.locator('[aria-live="polite"] > #hp-tooltip')).toHaveCount(
    1,
  );

  // Moving down inside the tip reads on and doesn't close it.
  const end = await tooltip.evaluate((tip) => {
    tip.textContent += " More to read.".repeat(60);
    window.visualViewport?.dispatchEvent(new Event("resize"));
    tip.scrollTop = tip.scrollHeight;
    return tip.scrollHeight > tip.clientHeight && tip.scrollTop > 0;
  });
  expect(end).toBe(true);
  await page.waitForTimeout(300);
  await expect(tooltip).toBeVisible();
  await expectInsideViewport(tooltip, 740, 220);
});

test("iPhone HelpTip tap toggles stay inside the viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await standIn(page);
  await page.goto("/");

  const tooltip = page.getByRole("tooltip");

  // Open Production and toggle HelpTip by tap and outside tap.
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "Production", exact: true })
    .click();
  const prodFilters = page.getByRole("button", { name: /^Filters/ });
  await expect(prodFilters).toBeVisible();
  await prodFilters.click();
  const gapHelp = page.getByRole("button", {
    name: "Explain Missing details",
    exact: true,
  });
  await gapHelp.click();
  await expect(tooltip).toHaveText(helpCopy.terms.provenanceGaps);
  await expectInsideViewport(tooltip, 390, 844);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await gapHelp.click();
  await expect(tooltip).toBeHidden();

  await gapHelp.click();
  await expect(tooltip).toBeVisible();
  await page.getByRole("heading", { name: "Production", exact: true }).click();
  await expect(tooltip).toBeHidden();

  // Open More -> Plant health register and check HelpTip bounds and accessibility.
  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Plant health register", exact: true })
    .click();
  const operatorHelp = page.getByRole("button", {
    name: "Explain APHA operator registration",
    exact: true,
  });
  await operatorHelp.click();
  await expect(tooltip).toHaveText(helpCopy.terms.operatorRegistration);
  await expectInsideViewport(tooltip, 390, 844);
  await operatorHelp.click();
  await expectAccessible(page, "Plant health register tooltips (phone)");
});
