import type { Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

const plantLavenderId = "0193a6f0-0000-7000-8000-000000000101";
const plantTomatoId = "0193a6f0-0000-7000-8000-000000000102";
const supplierPlugsId = "0193a6f0-0000-7000-8000-000000000201";
const supplierSeedsId = "0193a6f0-0000-7000-8000-000000000202";
const locationBenchId = "0193a6f0-0000-7000-8000-000000000301";
const locationFridgeId = "0193a6f0-0000-7000-8000-000000000302";
const stockTomatoId = "0193a6f0-0000-7000-8000-000000000401";
const stockCosmosId = "0193a6f0-0000-7000-8000-000000000402";
const purchasePlugsId = "0193a6f0-0000-7000-8000-000000000501";
const purchaseSeedsId = "0193a6f0-0000-7000-8000-000000000502";
const linePlugsUnstartedId = "0193a6f0-0000-7000-8000-000000000601";
const lineSeedsStockId = "0193a6f0-0000-7000-8000-000000000602";
const lineSundriesId = "0193a6f0-0000-7000-8000-000000000603";

const allFeaturesOn = [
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
].map((feature) => ({ feature, on: true }));

interface MockBenchOptions {
  isOwner: boolean;
  sentBatches?: Record<string, unknown>[];
  requestedPaths?: string[];
}

async function mockBenchServer(
  page: Page,
  { isOwner, sentBatches = [], requestedPaths = [] }: MockBenchOptions,
) {
  const plants = [
    {
      id: plantLavenderId,
      commonName: "Lavender",
      variety: "Hidcote",
      botanicalName: "Lavandula angustifolia",
      archived: false,
      hasPhoto: false,
      prices: [],
    },
    {
      id: plantTomatoId,
      commonName: "Tomato",
      variety: "Sungold",
      botanicalName: "Solanum lycopersicum",
      archived: false,
      hasPhoto: false,
      prices: [],
    },
  ];

  const suppliers = [
    {
      id: supplierPlugsId,
      name: "Greenfield Plugs",
      passportRegistrationNumber: "UK-9001",
      otherRegistrations: null,
      archived: false,
    },
    {
      id: supplierSeedsId,
      name: "Meadowbrook Seeds",
      passportRegistrationNumber: "UK-9002",
      otherRegistrations: null,
      archived: false,
    },
  ];

  const seedStock = [
    {
      id: stockTomatoId,
      plantId: plantTomatoId,
      plantName: "Tomato 'Sungold'",
      botanicalName: "Solanum lycopersicum",
      description: "Tomato Sungold F1 20 seeds",
      purchaseId: purchaseSeedsId,
      purchaseLineId: lineSeedsStockId,
      supplierId: supplierSeedsId,
      supplierName: "Meadowbrook Seeds",
      locationId: locationFridgeId,
      locationName: "Seed Fridge",
      unit: "Packets",
      initialAmount: 3,
      remainingAmount: 2,
      usedAmount: 1,
      remainingUncertain: false,
      status: "PartlySown",
      batchCount: 1,
      unitLocked: true,
      seedsPerPacket: 20,
      packetSays: "20 seeds",
      sourceReference: "LOT-26",
      sowBy: "2027-12-31",
      originCountry: "GB",
      supplierDocumentRef: null,
      notes: null,
      financialVoided: false,
      passportRequirement: "NotRequired",
      hasValidPassport: false,
      netCost: 6,
      vat: 0,
      costAnswer: "Amount",
      acquiredOn: "2026-10-01",
      createdAt: "2026-10-01T09:00:00Z",
    },
    {
      id: stockCosmosId,
      plantId: null,
      plantName: null,
      botanicalName: null,
      description: "Cosmos Purity 100 seeds",
      purchaseId: null,
      purchaseLineId: null,
      supplierId: supplierSeedsId,
      supplierName: "Meadowbrook Seeds",
      locationId: locationFridgeId,
      locationName: "Seed Fridge",
      unit: "Packets",
      initialAmount: 1,
      remainingAmount: 1,
      usedAmount: 0,
      remainingUncertain: false,
      status: "Held",
      batchCount: 0,
      unitLocked: false,
      seedsPerPacket: 100,
      packetSays: "100 seeds",
      sourceReference: "LOT-99",
      sowBy: "2028-06-30",
      originCountry: "GB",
      supplierDocumentRef: null,
      notes: null,
      financialVoided: false,
      passportRequirement: "NotRequired",
      hasValidPassport: false,
      netCost: null,
      vat: null,
      costAnswer: null,
      acquiredOn: "2026-10-02",
      createdAt: "2026-10-02T09:00:00Z",
    },
  ];

  const purchases = [
    {
      id: purchasePlugsId,
      supplierId: supplierPlugsId,
      supplierName: "Greenfield Plugs",
      purchasedOn: "2026-10-05",
      reference: "INV-401",
      notes: null,
      paidOn: null,
      voided: false,
      netTotal: 40,
      vatTotal: 8,
      supplierHasLogo: false,
      receiptIds: [],
      lines: [
        {
          id: linePlugsUnstartedId,
          description: "Lavender 'Hidcote' 9cm",
          quantity: 24,
          netCost: 28,
          vat: 5.6,
          batchCount: 0,
          isPlants: true,
          kind: "Plants",
          seedStockId: null,
        },
        {
          id: lineSundriesId,
          description: "Potting compost 70L",
          quantity: 4,
          netCost: 12,
          vat: 2.4,
          batchCount: 0,
          isPlants: false,
          kind: "Sundries",
          seedStockId: null,
        },
      ],
    },
    {
      id: purchaseSeedsId,
      supplierId: supplierSeedsId,
      supplierName: "Meadowbrook Seeds",
      purchasedOn: "2026-10-01",
      reference: "MS-108",
      notes: null,
      paidOn: "2026-10-02",
      voided: false,
      netTotal: 6,
      vatTotal: 0,
      supplierHasLogo: false,
      receiptIds: [],
      lines: [
        {
          id: lineSeedsStockId,
          description: "Tomato 'Sungold' seeds",
          quantity: 3,
          netCost: 6,
          vat: 0,
          batchCount: 1,
          isPlants: false,
          kind: "Seed",
          seedStockId: stockTomatoId,
        },
      ],
    },
  ];

  const production = [
    {
      containerId: "tray-1",
      labelCode: "C000011",
      batchId: "batch-11",
      traceabilityCode: "B000011",
      plantId: plantTomatoId,
      commonName: "Tomato",
      variety: "Sungold",
      botanicalName: "Solanum lycopersicum",
      quantity: 20,
      stage: "Sown",
      stageSince: "2026-10-03T09:00:00Z",
      locationName: "Greenhouse 1, Bench 1",
      potSizeName: "9cm",
      supplierName: "Meadowbrook Seeds",
      hasPhoto: false,
      locationId: locationBenchId,
      notCounted: false,
    },
    {
      containerId: "tray-2",
      labelCode: "C000012",
      batchId: "batch-12",
      traceabilityCode: "B000012",
      plantId: plantLavenderId,
      commonName: "Lavender",
      variety: "Hidcote",
      botanicalName: "Lavandula angustifolia",
      quantity: 24,
      stage: "PottedOn",
      stageSince: "2026-10-02T09:00:00Z",
      locationName: "Greenhouse 1, Bench 1",
      potSizeName: "9cm",
      supplierName: "Greenfield Plugs",
      hasPhoto: false,
      locationId: locationBenchId,
      notCounted: false,
    },
    {
      containerId: "tray-3",
      labelCode: "C000013",
      batchId: "batch-13",
      traceabilityCode: "B000013",
      plantId: plantLavenderId,
      commonName: "Lavender",
      variety: "Hidcote",
      botanicalName: "Lavandula angustifolia",
      quantity: 12,
      stage: "Ready",
      stageSince: "2026-10-04T09:00:00Z",
      locationName: "Greenhouse 1, Bench 1",
      potSizeName: "9cm",
      supplierName: "Greenfield Plugs",
      hasPhoto: false,
      locationId: locationBenchId,
      notCounted: false,
    },
  ];

  const lifecycles = [
    {
      kind: "batch",
      id: "batch-13",
      title: "Lavender",
      variety: "Hidcote",
      botanicalName: "Lavandula angustifolia",
      plantId: plantLavenderId,
      hasPhoto: false,
      stage: "Ready",
      source: "BoughtIn",
      supplierId: supplierPlugsId,
      supplierName: "Greenfield Plugs",
      purchaseId: purchasePlugsId,
      purchaseReference: "INV-401",
      purchasedOn: "2026-10-05",
      sourceReference: null,
      originCountry: "GB",
      sowBy: null,
      hasPurchaseLink: true,
      hasProvenanceGap: false,
      provenanceGapReason: null,
      passportReady: true,
      provenanceComplete: true,
      isFinished: false,
      seedInitialAmount: null,
      seedRemainingAmount: null,
      seedUnit: null,
      seedsPerPacket: null,
      batchCount: 1,
      containerCount: 1,
      growingNow: 12,
      germinatedTotal: 0,
      lostTotal: 0,
      soldTotal: 0,
      notCounted: false,
      totalCost: 20,
      unitCost: 1.67,
      traceabilityCodes: ["B000013"],
      containerLabels: ["C000013"],
      startedAt: "2026-10-04T09:00:00Z",
      latestActivityAt: "2026-10-04T09:00:00Z",
    },
  ];

  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    requestedPaths.push(`${request.method()} ${path}`);

    if (path === "/api/batches" && request.method() === "POST") {
      const body = request.postDataJSON() as Record<string, unknown>;
      sentBatches.push(body);
      await route.fulfill({
        status: 201,
        json: {
          eventId: body.eventId,
          batchId: "batch-new-1",
          labelCode: "C000099",
          traceabilityCode: "B000099",
        },
      });
      return;
    }

    if (path === "/api/species/search") {
      const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
      await route.fulfill({
        json: {
          plants: plants.filter((plant) =>
            [plant.commonName, plant.variety, plant.botanicalName]
              .filter(Boolean)
              .some((part) => part.toLowerCase().includes(q)),
          ),
          species: [],
          onlineUnavailable: false,
        },
      });
      return;
    }

    if (path === "/api/purchases") {
      if (!isOwner) {
        await route.fulfill({ status: 403, json: {} });
        return;
      }
      await route.fulfill({ json: purchases });
      return;
    }

    const data: Record<string, unknown> = {
      "/api/account/me": {
        id: isOwner ? "owner-1" : "staff-1",
        name: isOwner ? "Sam Fielding" : "Alex Moss",
        isOwner,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/settings/features": allFeaturesOn,
      "/api/assistant/status": {
        canAsk: false,
        setUp: false,
        readsImages: false,
      },
      "/api/plants": plants,
      "/api/suppliers": suppliers,
      "/api/locations": [
        {
          id: locationBenchId,
          name: "Bench 1",
          kind: "Bench",
          parentId: null,
          labelCode: "P0001",
          path: "Greenhouse 1, Bench 1",
          archived: false,
        },
      ],
      "/api/pot-sizes": [{ id: "pot-9cm", name: "9cm" }],
      "/api/seed-stock": seedStock,
      "/api/production": production,
      "/api/production/bench-counts": {
        buyingWaitingCount: isOwner ? 1 : 0,
        loggedInvoiceCount: isOwner ? 2 : 0,
        seedStoreCount: 2,
        uncertainSeedCount: 0,
        growingTrayCount: 2,
        readyTrayCount: 1,
      },
      "/api/lifecycles": lifecycles,
      "/api/money/summary": { months: [], owed: 0, owedToUs: 0 },
    };

    await route.fulfill({
      json: Object.hasOwn(data, path) ? data[path] : [],
    });
  });
}

async function expectNoOverflow(page: Page, context: string) {
  const wide = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(wide, `${context} horizontal overflow`).toBeLessThanOrEqual(0);
}

test("owner sees 4-stage Lifecycle Bench, live counts, and launchers cleanly on desktop and phone", async ({
  page,
}) => {
  await mockBenchServer(page, { isOwner: true });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Hello, Sam Fielding" }),
  ).toBeVisible();

  const benchBar = page.getByRole("region", { name: "Nursery stages" });
  await expect(
    benchBar.getByRole("button", { name: /Buying\s*1\s*plant line waiting/ }),
  ).toBeVisible();
  await expect(
    benchBar.getByRole("button", {
      name: /Seed store\s*2\s*packets ready to sow/,
    }),
  ).toBeVisible();
  await expect(
    benchBar.getByRole("button", { name: /Growing\s*3\s*trays growing/ }),
  ).toBeVisible();
  await expect(
    benchBar.getByRole("button", { name: /Ready\s*1\s*tray ready to sell/ }),
  ).toBeVisible();

  const launchers = page.getByRole("region", { name: "Start something new" });
  for (const name of [
    "Batch",
    "Plant health check",
    "Treatment",
    "Move trays",
    "Supplier invoice",
  ]) {
    await expect(
      launchers.getByRole("button", { name: new RegExp(`^${name}`) }),
    ).toBeVisible();
  }

  await expect(
    launchers.getByRole("button", {
      name: /^Trade invoice|^Consignment|^Customer/,
    }),
  ).toHaveCount(0);
  await expectNoOverflow(page, "Owner Record work desktop");
  await expectAccessible(page, "Owner Lifecycle Bench Record work");

  // Phone layout fits with zero horizontal overflow.
  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoOverflow(page, "Owner Record work phone");

  // Growing and Ready open the list of trays they count, and Ready shows only those.
  const trayList = page.getByRole("heading", { name: "Trays & bulk work" });
  const trays = page.locator(".narrow-only .production-row");
  await benchBar.getByRole("button", { name: /Growing/ }).click();
  await expect(trayList).toBeVisible();
  await expect(trays).toHaveCount(3);
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Record", exact: true })
    .click();
  await benchBar.getByRole("button", { name: /Ready/ }).click();
  await expect(trayList).toBeVisible();
  await expect(trays).toHaveCount(1);
  await expect(trays).toContainText("C000013");
});

test("a treatment started from + New belongs to Record work, and its form stays under the phone's bottom bar", async ({
  page,
}) => {
  await mockBenchServer(page, { isOwner: false });
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto("/");

  const bar = page.locator(".bottom-nav");
  await bar.getByRole("button", { name: "+ New", exact: true }).click();
  await page.getByRole("button", { name: /^Treatment/ }).click();
  await expect(
    page.getByRole("heading", { name: "Record a treatment" }),
  ).toBeVisible();
  const record = bar.getByRole("button", { name: "Record", exact: true });
  await expect(record).toHaveAttribute("aria-current", "page");

  await page.locator(".treatment-place-choices button").first().click();
  await page
    .locator(".many-trays")
    .getByRole("button", { name: "Next" })
    .click();
  const form = page.locator(".many-trays.filling");
  await expect(form).toBeVisible();

  // With the form behind the bar, the bar is still what's pressed.
  await form.evaluate((element) => {
    const { top } = element.getBoundingClientRect();
    window.scrollBy(0, top - 100);
  });
  const box = (await form.boundingBox())!;
  const barBox = (await bar.boundingBox())!;
  expect(box.y + box.height).toBeGreaterThan(barBox.y + 10);
  await record.click({ timeout: 5_000 });
  await expect(
    page.getByRole("heading", { name: "Record a treatment" }),
  ).toHaveCount(0);
});

test("staff see only 3 non-financial stages and never request /api/purchases", async ({
  page,
}) => {
  const requestedPaths: string[] = [];
  await mockBenchServer(page, { isOwner: false, requestedPaths });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Hello, Alex Moss" }),
  ).toBeVisible();

  const benchBar = page.getByRole("region", { name: "Nursery stages" });
  await expect(benchBar.getByRole("button")).toHaveCount(3);
  await expect(benchBar.getByRole("button", { name: /Buying/ })).toHaveCount(0);
  await expect(
    benchBar.getByRole("button", { name: /Seed store/ }),
  ).toBeVisible();
  await expect(benchBar.getByRole("button", { name: /Growing/ })).toBeVisible();
  await expect(benchBar.getByRole("button", { name: /Ready/ })).toBeVisible();

  await expect(
    page
      .getByRole("region", { name: "Start something new" })
      .getByRole("button", { name: "Supplier invoice" }),
  ).toHaveCount(0);

  await expectNoOverflow(page, "Staff Record work desktop");
  await expectAccessible(page, "Staff Lifecycle Bench Record work");

  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoOverflow(page, "Staff Record work phone");

  await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
  await expect(
    page.getByRole("heading", { name: "Find the plant" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Sow from Seed store/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Take cuttings", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /From a supplier invoice/ }),
  ).toHaveCount(0);
  await expectAccessible(page, "Staff New batch");

  expect(
    requestedPaths.filter((entry) => entry.includes("/api/purchases")),
  ).toHaveLength(0);
});

test("Sow from Seed store opens searchable packet picker and sends seedStockId", async ({
  page,
}) => {
  const sentBatches: Record<string, unknown>[] = [];
  await mockBenchServer(page, { isOwner: true, sentBatches });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
  await page.getByRole("button", { name: /Sow from Seed store/ }).click();

  await expect(
    page.getByRole("heading", { name: "Find the plant" }),
  ).toBeVisible();
  const searchBox = page.getByPlaceholder(
    "Search seed packets by plant, supplier or lot...",
  );
  await expect(searchBox).toBeVisible();
  await expectAccessible(page, "New batch with Seed store picker open");

  await searchBox.fill("LOT-26");
  const packetList = page.locator(".origin-list");
  await expect(packetList.getByRole("button")).toHaveCount(1);
  await packetList.getByRole("button", { name: /Tomato 'Sungold'/ }).click();

  await expect(page.getByRole("heading", { name: "How many?" })).toBeVisible();
  await expect(
    page.getByText(/From Seed store:\s*Tomato Sungold F1 20 seeds/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  // Matched seed packet with GB origin skips straight to Photos.
  await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();
  await page.getByRole("button", { name: "Skip photos", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Start batch", exact: true }).click();

  await expect(page.getByRole("status")).toContainText("Started");
  expect(sentBatches).toHaveLength(1);
  expect(sentBatches[0]).toMatchObject({
    plantId: plantTomatoId,
    source: "SeedLot",
    seedStockId: stockTomatoId,
    purchaseLineId: null,
  });
});

test("supplier invoice picker starts Plants via purchaseLineId and Seed via seedStockId", async ({
  page,
}) => {
  const sentBatches: Record<string, unknown>[] = [];
  await mockBenchServer(page, { isOwner: true, sentBatches });

  // 1. Start a batch from a bought-in plants line.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
  await page.getByRole("button", { name: /From a supplier invoice/ }).click();

  const invoiceSearch = page.getByPlaceholder(
    "Search by supplier, invoice reference, plant or date...",
  );
  await expect(invoiceSearch).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Log a new invoice PDF", exact: true }),
  ).toBeVisible();
  await expectAccessible(page, "New batch with supplier invoice picker open");

  await invoiceSearch.fill("INV-401");
  const invoiceList = page.locator(".origin-list");
  await expect(invoiceList.getByRole("button")).toHaveCount(1);
  await invoiceList
    .getByRole("button", { name: /Lavender 'Hidcote' 9cm/ })
    .click();

  await expect(
    page.getByText(/From invoice:\s*Greenfield Plugs INV-401/),
  ).toBeVisible();
  await page.locator(".plant-card", { hasText: "Lavender 'Hidcote'" }).click();

  await expect(page.getByRole("heading", { name: "How many?" })).toBeVisible();
  await expect(page.getByTestId("quantity")).toHaveText("24");
  await page.getByRole("button", { name: "Next", exact: true }).click();

  // Step 3 locks source, supplier and date, skips manual cost, and requires origin.
  await expect(
    page.getByRole("heading", { name: "Where from?" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Bought in", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("combobox", { name: /^Supplier/ }),
  ).toBeDisabled();
  await expect(page.getByLabel(/cost\? \(£, optional\)/)).toHaveCount(0);
  await expect(
    page.getByText(
      "The cost comes from the supplier invoice, so there's nothing to add here.",
    ),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Country of origin" })
    .selectOption("GB");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Skip photos", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Start batch", exact: true }).click();

  await expect(page.getByRole("status")).toContainText(
    "Started 24 Lavender 'Hidcote'",
  );
  expect(sentBatches[0]).toMatchObject({
    plantId: plantLavenderId,
    source: "BoughtIn",
    quantity: 24,
    supplierId: supplierPlugsId,
    purchaseLineId: linePlugsUnstartedId,
    seedStockId: null,
  });

  // 2. Start a batch from a seed invoice line in the New menu.
  await page
    .locator(".topbar")
    .getByRole("button", { name: "+ New", exact: true })
    .click();
  await page.getByRole("menuitem", { name: /^Batch Sow seed/ }).click();
  await page.getByRole("button", { name: /From a supplier invoice/ }).click();
  await page
    .locator(".origin-list")
    .getByRole("button", { name: /Tomato 'Sungold' seeds/ })
    .click();

  await expect(page.getByRole("heading", { name: "How many?" })).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Skip photos", exact: true }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Start batch", exact: true }).click();

  await expect(page.getByRole("status")).toContainText("Started");
  expect(sentBatches[1]).toMatchObject({
    plantId: plantTomatoId,
    source: "SeedLot",
    seedStockId: stockTomatoId,
    purchaseLineId: null,
  });
});

test("New batch can start from cuttings", async ({ page }) => {
  await mockBenchServer(page, { isOwner: false });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: /^Batch Sow seed/ }).click();
  await page
    .getByRole("button", { name: "Take cuttings", exact: true })
    .click();

  await expect(
    page.getByText(
      "Taking cuttings. Choose the plant below to pick its mother plant.",
    ),
  ).toBeVisible();
  await page.locator(".plant-card", { hasText: "Lavender 'Hidcote'" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await expect(
    page.getByRole("button", { name: "Cuttings", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("the dashboard keeps stock counts in Seed store and puts urgent work beside the scanner", async ({
  page,
}) => {
  await mockBenchServer(page, { isOwner: true });
  await page.route("**/api/consumables*", (route) =>
    route.fulfill({
      json: [
        {
          id: "compost",
          name: "Seed compost",
          archived: false,
          unit: "litres",
          needsCount: true,
        },
      ],
    }),
  );
  await page.route("**/api/alerts", (route) =>
    route.fulfill({
      json: [
        {
          kind: "ClimateFrost",
          where: "climate",
          title: "Frost risk in Greenhouse 1",
          why: "The last reading was 2 °C.",
          level: "Problem",
          count: 1,
        },
        {
          kind: "SeedSowBy",
          where: "seed-stock",
          title: "Two packets are approaching their sow-by date",
          why: "Check the packets before sowing.",
          level: "Soon",
          count: 2,
        },
      ],
    }),
  );
  await page.route("**/api/jobs", (route) =>
    route.fulfill({
      json: [
        {
          id: "water",
          title: "Water the seedlings",
          locationName: "Greenhouse 1",
          daysLate: 1,
          due: true,
        },
        {
          id: "clean",
          title: "Clean the seed trays",
          locationName: "Potting shed",
          daysLate: 0,
          due: true,
        },
      ],
    }),
  );
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/");
  const scanner = page.locator(".home-lookup");
  const frost = page.getByText("Frost risk in Greenhouse 1");
  await expect(frost).toBeVisible();
  await expect(page.getByText("Water the seedlings")).toBeVisible();
  await expect(page.getByText("1 consumable needs a count")).toHaveCount(0);
  expect((await frost.boundingBox())!.x).toBeGreaterThan(
    (await scanner.boundingBox())!.x,
  );
  await page.screenshot({ path: "build/peek/desk-work.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  expect((await scanner.boundingBox())!.y).toBeLessThan(
    (await frost.boundingBox())!.y,
  );
  expect((await frost.boundingBox())!.y).toBeLessThan(
    (await page.locator(".home-launchers").boundingBox())!.y,
  );
  await page.screenshot({ path: "build/peek/phone-work.png" });
  await page
    .getByRole("region", { name: "Nursery stages" })
    .getByRole("button", { name: /Seed store/ })
    .click();
  await page
    .getByRole("button", { name: "1 consumable needs a count" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Seed compost" }),
  ).toBeVisible();
});
