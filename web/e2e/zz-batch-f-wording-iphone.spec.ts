import type { Locator, Page } from "@playwright/test";
import { help as helpCopy } from "../src/lib/i18n/locales/en/help";
import { expect, test } from "./fixtures";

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

async function standIn(
  page: Page,
  { failWhereWeStand = false }: { failWhereWeStand?: boolean } = {},
) {
  const supplierId = "01940000-0000-7000-8000-000000000031";
  const plantId = "01940000-0000-7000-8000-000000000010";
  const customerId = "01940000-0000-7000-8000-000000000071";
  const containerId = "01940000-0000-7000-8000-000000000081";

  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;

    if (path === "/api/where-we-stand" && failWhereWeStand) {
      await route.fulfill({ status: 500, body: "" });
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
      "/api/settings/vat-rates": { standard: 20, reduced: 5, changes: [] },
      "/api/settings/nursery": {
        name: "Croft View Nursery",
        address: "1 Nursery Lane",
        vatRegistered: false,
        vatNumber: null,
      },
      "/api/money/summary": {
        months: [
          {
            month: "2026-11",
            income: 240,
            spending: 110,
            incomeNet: 240,
            spendingNet: 110,
            spendingByKind: { seed: 40, plants: 50, sundries: 20 },
            spendingByKindNet: { seed: 40, plants: 50, sundries: 20 },
          },
        ],
        owed: 180,
        owedToUs: 95,
        owedNet: 180,
        owedToUsNet: 95,
        unpaidPurchases: 2,
        unpaidInvoices: 1,
        vatRegistered: false,
      },
      "/api/money/takings": [],
      "/api/suppliers": [
        {
          id: supplierId,
          name: "Meadow Seed Co",
          supplies: "Herb and perennial seed",
          passportRegistrationNumber: "GB 77777",
          archived: false,
          hasLogo: false,
          purchaseCount: 1,
          lastPurchaseOn: "2026-10-12",
          totalSpend: 42.5,
        },
      ],
      "/api/customers": [
        {
          id: customerId,
          name: "Green Lane Gardens",
          tradeCustomer: true,
          archived: false,
        },
      ],
      "/api/plants": [
        {
          id: plantId,
          commonName: "Lavender",
          variety: "Hidcote",
          botanicalName: "Lavandula angustifolia",
          archived: false,
          hasPhoto: false,
          vatBand: "Standard",
          prices: [{ potSizeId: "pot-9", potSizeName: "9cm", price: 3.5 }],
        },
      ],
      "/api/pot-sizes": [{ id: "pot-9", name: "9cm", archived: false }],
      "/api/production": [
        {
          containerId,
          labelCode: "C000010",
          batchId: "01940000-0000-7000-8000-000000000090",
          traceabilityCode: "B000010",
          plantId,
          commonName: "Lavender",
          variety: "Hidcote",
          quantity: 12,
          stage: "Ready",
          stageSince: "2026-11-10T09:00:00Z",
          locationName: "Bench 1",
          potSizeName: "9cm",
          hasPhoto: false,
          notCounted: false,
        },
      ],
      "/api/lifecycles": [
        {
          kind: "batch",
          id: "01940000-0000-7000-8000-000000000003",
          title: "Courgette",
          variety: "Romanesco",
          botanicalName: "Cucurbita pepo",
          plantId,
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
          batchCount: 1,
          containerCount: 1,
          growingNow: 25,
          germinatedTotal: 0,
          lostTotal: 0,
          soldTotal: 0,
          notCounted: false,
          traceabilityCodes: ["B000149"],
          containerLabels: ["C000094"],
          startedAt: "2026-11-30T00:00:00Z",
          latestActivityAt: "2026-11-30T09:00:00Z",
        },
      ],
      "/api/seed-stock": [
        {
          id: "01940000-0000-7000-8000-000000000051",
          plantId: null,
          description: "Cosmos Purity 100 seeds",
          unit: "Packets",
          initialAmount: 1,
          remainingAmount: 1,
          usedAmount: 0,
          remainingUncertain: false,
          status: "Held",
          batchCount: 0,
          originCountry: "GB",
          passportRequirement: "NotRequired",
          hasValidPassport: false,
          createdAt: "2026-10-02T09:00:00Z",
        },
      ],
      "/api/purchases": [
        {
          id: "01940000-0000-7000-8000-000000000041",
          supplierId,
          supplierName: "Meadow Seed Co",
          purchasedOn: "2026-10-12",
          reference: "INV-101",
          paidOn: null,
          voided: false,
          netTotal: 42.5,
          vatTotal: 0,
          lines: [
            {
              id: "01940000-0000-7000-8000-000000000042",
              description: "Lavender Hidcote seed",
              quantity: 2,
              netCost: 42.5,
              vat: 0,
              kind: "Seed",
              batchCount: 0,
            },
          ],
          receiptIds: [],
          receipts: [],
        },
      ],
      "/api/invoices": [
        {
          id: "01940000-0000-7000-8000-000000000061",
          number: 1,
          kind: "Invoice",
          customerName: "Green Lane Gardens",
          issuedOn: "2026-12-20",
          dueOn: "2027-01-31",
          paidOn: null,
          credited: false,
          creditsInvoiceId: null,
          total: 95,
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
        received: [
          {
            id: "01940000-0000-7000-8000-000000000095",
            receivedOn: "2026-10-12",
            supplier: "Meadow Seed Co",
            supplierRegistration: "GB 77777",
            batchId: "01940000-0000-7000-8000-000000000090",
            batchCode: "B000010",
            plantName: "Lavender 'Hidcote'",
            partA: "Lavandula angustifolia",
            partB: "GB 77777",
            partC: "LOT-7",
            partD: "GB",
            partE: null,
            status: "Held",
            recordedBy: "Sam",
          },
        ],
        examinations: [],
      },
      "/api/label-stocks": [],
      "/api/printers": [],
    };

    await route.fulfill({ json: Object.hasOwn(data, path) ? data[path] : [] });
  });
}

test("plain UK wording and tap-open explanations are reachable on a phone at 390px", async ({
  page,
}) => {
  const width = 390;
  const height = 844;
  await page.setViewportSize({ width, height });
  await standIn(page);
  await page.goto("/");

  // Phone bottom nav fits cleanly without ellipsis clipping on any label.
  const bottomNav = page.getByRole("navigation", { name: "Phone" });
  await expect(
    bottomNav.getByRole("button", { name: "Record", exact: true }),
  ).toBeVisible();
  const clippedNavLabels = await bottomNav.evaluate((nav) =>
    [...nav.querySelectorAll("button > span:last-child")]
      .filter((el) => el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.textContent?.trim()),
  );
  expect(clippedNavLabels).toEqual([]);

  // Production: plain filter name, short search hint, and tap-open ? help.
  await bottomNav
    .getByRole("button", { name: "Production", exact: true })
    .click();
  await expect(page.getByPlaceholder("Plant, batch or tray")).toBeVisible();
  await page.getByRole("button", { name: /^Filters/ }).click();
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
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toHaveText(helpCopy.terms.provenanceGaps);
  await expectInsideViewport(tooltip, width, height);
  await gapHelp.click();
  await expect(tooltip).toBeHidden();

  // Add invoice or seed wizard: no 1-3 numbering inside step 1 of 4, short Continue button.
  await page
    .getByRole("button", { name: "Add invoice or seed", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Add invoice or seed",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Type it in yourself" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Type it in yourself" }).click();
  await expect(
    page.getByRole("button", { name: "Save and continue", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();

  // Seed store: Needs checking explanation visible on screen without hover.
  await bottomNav.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Seed store", exact: true }).click();
  await expect(page.getByPlaceholder("Plant, variety or lot")).toBeVisible();
  await page.getByRole("button", { name: /^Filters/ }).click();
  await page.getByRole("button", { name: /Needs checking/ }).click();
  await expect(page.getByText(helpCopy.seedStock.needsChecking)).toBeVisible();

  // Buying: Seed / Plants / Sundries explanation visible on screen and Not for the nursery ? tap works.
  await bottomNav.getByRole("button", { name: "More", exact: true }).click();
  await page
    .getByRole("button", { name: "Supplier invoices", exact: true })
    .click();
  await expect(page.getByPlaceholder("Supplier, ref or item")).toBeVisible();
  await page
    .getByRole("button", { name: "Add a supplier invoice", exact: true })
    .click();
  await page
    .locator("label", { hasText: /^\s*Supplier/ })
    .locator("select")
    .selectOption({ label: "Meadow Seed Co" });
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText(helpCopy.terms.lineKind.Plants)).toBeVisible();
  await page.getByRole("button", { name: "Seed", exact: true }).click();
  await expect(page.getByText(helpCopy.terms.lineKind.Seed)).toBeVisible();
  await page.getByRole("button", { name: "Sundries", exact: true }).click();
  await expect(page.getByText(helpCopy.terms.lineKind.Sundries)).toBeVisible();
  const notForNurseryHelp = page.getByRole("button", {
    name: "Explain the Not for the nursery tick",
    exact: true,
  });
  await notForNurseryHelp.click();
  await expect(tooltip).toHaveText(helpCopy.terms.notForNursery);
  await expectInsideViewport(tooltip, width, height);
  await notForNurseryHelp.click();

  // Trade invoices: Not paid card and filter, New trade invoice, and tray-count note visible on screen.
  await bottomNav.getByRole("button", { name: "More", exact: true }).click();
  await page
    .getByRole("button", { name: "Trade invoices", exact: true })
    .click();
  await expect(page.getByText(/Not paid/).last()).toBeVisible();
  await page.getByRole("button", { name: /^Filters/ }).click();
  await expect(page.getByRole("button", { name: /^Not paid/ })).toBeVisible();
  await page
    .getByRole("button", { name: "New trade invoice", exact: true })
    .click();
  await page
    .getByLabel("Customer")
    .selectOption({ label: "Green Lane Gardens" });
  await page
    .locator("label.line-plant select")
    .first()
    .selectOption({ index: 1 });
  await expect(page.getByLabel("Which tray are these from?")).toBeVisible();
  await expect(
    page.getByText(
      "When you issue the invoice, the plants come off the tray you choose.",
    ),
  ).toBeVisible();

  // Money: takings and accountant export explanations visible on screen without hover.
  await bottomNav.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Money", exact: true }).click();
  await expect(page.getByText("2 supplier invoices not paid")).toBeVisible();
  await expect(page.getByText("1 trade invoice not paid")).toBeVisible();
  await expect(page.getByText(helpCopy.money.exportCsv)).toBeVisible();
  await page
    .getByRole("button", { name: "Add a day's takings", exact: true })
    .click();
  await expect(page.getByText(helpCopy.money.addTakings)).toBeVisible();

  // Plant health register: Kept on file (not Held) and tap-open ? help.
  await bottomNav.getByRole("button", { name: "More", exact: true }).click();
  await page
    .getByRole("button", { name: "Plant health register", exact: true })
    .click();
  await expect(page.getByText("Kept on file").first()).toBeVisible();
  const opHelp = page.getByRole("button", {
    name: "Explain APHA operator registration",
    exact: true,
  });
  await opHelp.click();
  await expect(tooltip).toHaveText(helpCopy.terms.operatorRegistration);
  await expectInsideViewport(tooltip, width, height);
  await opHelp.click();

  // Settings: Shared devices name and Label rolls optional-fields explanation visible on screen.
  await bottomNav
    .getByRole("button", { name: "Settings", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: /Shared devices/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Label rolls/ }).click();
  await page.getByRole("button", { name: "Add a roll", exact: true }).click();
  await page.getByText("More about this roll (optional)").click();
  await expect(
    page.getByText(
      "Darkness, speed and core size are optional, so you can leave them empty.",
    ),
  ).toBeVisible();
});

test("Where we stand shows its load error once and fits England and Wales note cleanly", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await standIn(page, { failWhereWeStand: true });
  await page.goto("/");

  await page
    .getByRole("navigation", { name: "Phone" })
    .getByRole("button", { name: "More", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Where we stand", exact: true })
    .click();

  await expect(
    page.getByText("These checks are for nurseries in England and Wales."),
  ).toBeVisible();
  await expect(
    page.getByText("We couldn't check where we stand just now."),
  ).toHaveCount(1);
});
