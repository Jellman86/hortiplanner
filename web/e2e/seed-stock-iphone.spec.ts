import { expectSelectedHoverContrast } from "./hover-contrast";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

test("seed stock purchase check, passport recording and sowing drawdown work at iPhone size", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });

  const supplierId = "00000000-0000-0000-0000-000000000701";
  const plantId = "00000000-0000-0000-0000-000000000702";
  const placeId = "00000000-0000-0000-0000-000000000703";
  const stockId = "00000000-0000-0000-0000-000000000704";

  let remainingAmount = 2;
  let status: "Held" | "PartlySown" | "UsedUp" = "Held";
  let hasValidPassport = false;
  const passports: Record<string, unknown>[] = [];
  const batches: Record<string, unknown>[] = [];

  const currentStock = () => ({
    id: stockId,
    plantId,
    plantName: "Tomato 'Moneymaker'",
    botanicalName: "Solanum lycopersicum",
    description: "Tomato Moneymaker 250 seeds",
    purchaseId: null,
    purchaseLineId: null,
    supplierId,
    supplierName: "Moles Seeds",
    locationId: placeId,
    locationName: "Seed Fridge",
    unit: "Packets",
    initialAmount: 2,
    remainingAmount,
    usedAmount: 2 - remainingAmount,
    remainingUncertain: false,
    status,
    batchCount: batches.length,
    unitLocked: batches.length > 0,
    seedsPerPacket: 250,
    packetSays: "250 seeds",
    sourceReference: "LOT-26",
    sowBy: "2027-12-31",
    originCountry: "GB",
    supplierDocumentRef: null,
    notes: null,
    financialVoided: false,
    passportRequirement: "Required",
    hasValidPassport,
    netCost: 5.0,
    vat: 0,
    costAnswer: "Amount",
    acquiredOn: "2026-12-01",
    createdAt: "2026-12-01T09:00:00Z",
  });

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();

    if (path === "/api/account/me") {
      return route.fulfill({
        json: {
          id: "owner-1",
          name: "Sam",
          isOwner: true,
          isTeam: false,
          pictureAt: null,
        },
      });
    }
    if (path === "/api/bench/people") return route.fulfill({ json: null });
    if (path === "/api/settings/features") {
      return route.fulfill({
        json: [
          "Passports",
          "Invoices",
          "Purchases",
          "Jobs",
          "Costs",
          "MotherPlants",
          "BatchPhotos",
        ].map((feature) => ({ feature, on: true })),
      });
    }
    if (path === "/api/alerts") return route.fulfill({ json: [] });
    if (path === "/api/backups/status")
      return route.fulfill({ json: { known: true, healthy: true } });
    if (path === "/api/events/recent") return route.fulfill({ json: [] });
    if (path === "/api/containers/active") return route.fulfill({ json: [] });
    if (path === "/api/jobs/due") return route.fulfill({ json: [] });
    if (path === "/api/pot-sizes") return route.fulfill({ json: [] });
    if (path === "/api/mother-plants") return route.fulfill({ json: [] });
    if (path === "/api/plants") {
      return route.fulfill({
        json: [
          {
            id: plantId,
            commonName: "Tomato",
            variety: "Moneymaker",
            botanicalName: "Solanum lycopersicum",
            archived: false,
            hasPhoto: false,
            prices: [],
          },
        ],
      });
    }
    if (path === "/api/suppliers") {
      return route.fulfill({
        json: [
          {
            id: supplierId,
            name: "Moles Seeds",
            passportRegistrationNumber: "UK-12345",
            archived: false,
          },
        ],
      });
    }
    if (path === "/api/locations") {
      return route.fulfill({
        json: [
          {
            id: placeId,
            name: "Seed Fridge",
            kind: "Site",
            parentId: null,
            archived: false,
            path: "Seed Fridge",
            photoIds: [],
          },
          {
            id: "00000000-0000-0000-0000-000000000709",
            name: "Prop Bench",
            kind: "Bench",
            parentId: placeId,
            archived: false,
            path: "Seed Fridge / Prop Bench",
            photoIds: [],
          },
        ],
      });
    }
    if (path === "/api/purchases" && method === "GET") {
      return route.fulfill({
        json: [
          {
            id: "invoice",
            supplierName: "Moles Seeds",
            reference: "INV-123",
            purchasedOn: "2026-11-20",
            lines: [
              {
                id: "seed-line",
                kind: "Seed",
                description: "50 seeds",
                netCost: 5,
              },
            ],
          },
        ],
      });
    }
    if (path === "/api/seed-stock" && method === "GET") {
      return route.fulfill({ json: [currentStock()] });
    }
    if (path === `/api/seed-stock/${stockId}` && method === "GET") {
      return route.fulfill({
        json: {
          item: currentStock(),
          batches,
          adjustments: [],
          passports,
        },
      });
    }
    if (
      path === `/api/seed-stock/${stockId}/received-passport-draft` &&
      method === "GET"
    ) {
      return route.fulfill({
        json: {
          supplierId,
          receivedOn: "2026-12-01",
          partA: "Solanum lycopersicum",
          partB: "UK-12345",
          partC: "LOT-26",
          partD: "GB",
        },
      });
    }
    if (path === "/api/received-passports" && method === "POST") {
      const body = req.postDataJSON() as Record<string, unknown>;
      hasValidPassport = true;
      passports.push({
        id: "pp-1",
        status: "Held",
        receivedOn: body.receivedOn,
        partA: body.partA,
        partB: body.partB,
        partC: body.partC,
        partD: body.partD,
        partE: body.partE ?? null,
      });
      return route.fulfill({ status: 201, json: { id: "pp-1" } });
    }
    if (path === "/api/batches" && method === "POST") {
      const body = req.postDataJSON() as Record<string, unknown>;
      expect(body.seedStockId).toBe(stockId);
      expect(body.seedStockUsed).toBe(0.5);
      remainingAmount = 1.5;
      status = "PartlySown";
      batches.push({
        batchId: "batch-1",
        traceabilityCode: "B-100",
        plantName: "Tomato 'Moneymaker'",
        used: 0.5,
        sownAt: "2026-12-04T10:00:00Z",
      });
      return route.fulfill({
        status: 201,
        json: {
          eventId: body.eventId,
          batchId: "batch-1",
          traceabilityCode: "B-100",
          containerId: "cont-1",
          labelCode: "T-001",
        },
      });
    }
    return route.fulfill({ json: [] });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("button", { name: "Seed store" }).click();

  await expect(page.getByRole("heading", { name: "Seed store" })).toBeVisible();
  const stockList = page.locator(".stock-card");
  await expect(stockList.getByText("Tomato 'Moneymaker'")).toBeVisible();
  await expect(stockList.getByText("Needs a passport")).toBeVisible();
  await expectAccessible(page);

  await stockList.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Open details" }).click();
  await expect(
    page.getByText("2 packets left", { exact: true }).last(),
  ).toBeVisible();

  await page.getByRole("button", { name: "Say where it came from" }).click();
  const invoice = page.getByRole("button", { name: /INV-123/ });
  await invoice.click();
  await expectSelectedHoverContrast(invoice);
  await page.getByRole("button", { name: "Continue" }).click();
  await expectSelectedHoverContrast(
    page.getByRole("button", { name: /50 seeds/ }),
  );
  await page.getByRole("button", { name: "Cancel" }).click();

  await page.getByRole("button", { name: "Record received passport" }).click();
  await expect(
    page.getByText(
      "Tick the box above to confirm you copied this from the supplier's plant passport label before saving.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save passport" }),
  ).toBeDisabled();
  await page.getByLabel("Part B (supplier registration)").fill("UK-12345");
  await page.getByLabel("Part D (country of origin)").fill("GB");
  await page
    .getByLabel("I copied this from the supplier's plant passport label.")
    .check();
  await page.getByRole("button", { name: "Save passport" }).click();
  await expect(page.getByText("Passport kept on file")).toBeVisible();

  await page.getByRole("button", { name: "Sow from this" }).click();
  await expect(page.getByRole("heading", { name: "How many?" })).toBeVisible();
  await page.getByRole("button", { name: "Half", exact: true }).click();
  await expect(
    page.getByText("Uses 0.5 packets, leaving 1.5 packets in Seed store."),
  ).toBeVisible();

  await page.getByRole("button", { name: "Next" }).click();
  // Step 3 (Where from?) is skipped automatically because origin and supplier come from stock.
  await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();
  await page.getByRole("button", { name: "Skip photos" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByRole("heading", { name: "Check and start" }),
  ).toBeVisible();

  // Each answer has most of the phone's width, rather than a few letters a line beside its Change button.
  const answers = page.locator(".batch-check dd > span");
  await expect(answers.first()).toBeVisible();
  const list = (await page.locator(".batch-check").boundingBox())!;
  for (const answer of await answers.all()) {
    expect((await answer.boundingBox())!.width).toBeGreaterThan(list.width / 2);
  }

  // Changing one answer leads straight back here. Back would only go a step further away, so it isn't offered.
  await page.getByRole("button", { name: /^Change seed sown/ }).click();
  const backToCheck = page.getByRole("button", { name: "Back to check" });
  await expect(backToCheck).toBeVisible();
  await expect(page.getByRole("button", { name: "Next" })).toHaveCount(0);
  const tops = await page
    .locator(".form-footer-actions button")
    .evaluateAll((buttons) =>
      buttons.map((button) => Math.round(button.getBoundingClientRect().top)),
    );
  expect(tops).toHaveLength(2);
  expect(new Set(tops).size).toBe(1);
  await backToCheck.click();
  await page.getByRole("button", { name: "Start batch" }).click();

  await expect(page.getByText(/T-001/)).toBeVisible();
});

test("enriched desktop seed stock list renders plant thumbnails, calm unmatched pills, lifecycle navigation and plant info", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });

  const supplierId = "00000000-0000-0000-0000-000000000801";
  const plantId = "00000000-0000-0000-0000-000000000802";
  const placeId = "00000000-0000-0000-0000-000000000803";
  const tomatoStockId = "00000000-0000-0000-0000-000000000804";
  const sweetPeaStockId = "00000000-0000-0000-0000-000000000805";

  const tinyPng = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00,
    0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
    0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49,
    0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
  ]);

  const tomatoStock = {
    id: tomatoStockId,
    plantId,
    plantName: "Tomato 'Moneymaker'",
    botanicalName: "Solanum lycopersicum",
    description: "Tomato Moneymaker 250 seeds",
    purchaseId: null,
    purchaseLineId: null,
    supplierId,
    supplierName: "Meadowbank Seeds",
    locationId: placeId,
    locationName: "Seed Fridge",
    unit: "Packets",
    initialAmount: 2,
    remainingAmount: 2,
    usedAmount: 0,
    remainingUncertain: false,
    status: "Held",
    batchCount: 0,
    unitLocked: false,
    seedsPerPacket: 250,
    packetSays: "250 seeds",
    sourceReference: "MB-204",
    sowBy: "2027-12-31",
    originCountry: "GB",
    supplierDocumentRef: null,
    notes: null,
    financialVoided: false,
    passportRequirement: "Required",
    hasValidPassport: true,
    netCost: 4.2,
    vat: 0,
    costAnswer: "Amount",
    acquiredOn: "2026-12-01",
    createdAt: "2026-12-01T09:00:00Z",
  };

  const sweetPeaStock = {
    id: sweetPeaStockId,
    plantId: null,
    plantName: null,
    botanicalName: null,
    description: "Sweet Pea 'Matucana' 50 seeds",
    purchaseId: null,
    purchaseLineId: null,
    supplierId,
    supplierName: "Meadowbank Seeds",
    locationId: placeId,
    locationName: "Seed Fridge",
    unit: "Packets",
    initialAmount: 1,
    remainingAmount: 1,
    usedAmount: 0,
    remainingUncertain: false,
    status: "Held",
    batchCount: 0,
    unitLocked: false,
    seedsPerPacket: 50,
    packetSays: "50 seeds",
    sourceReference: "MB-311",
    sowBy: null,
    originCountry: "GB",
    supplierDocumentRef: null,
    notes: null,
    financialVoided: false,
    passportRequirement: "None",
    hasValidPassport: false,
    netCost: 3.1,
    vat: 0,
    costAnswer: "Amount",
    acquiredOn: "2026-12-02",
    createdAt: "2026-12-02T09:00:00Z",
  };

  const tomatoLifecycleSummary = {
    kind: "seed-stock",
    id: tomatoStockId,
    title: "Tomato",
    variety: "Moneymaker",
    botanicalName: "Solanum lycopersicum",
    plantId,
    hasPhoto: true,
    stage: "SeedStore",
    source: "SeedLot",
    supplierId,
    supplierName: "Meadowbank Seeds",
    purchaseId: null,
    purchaseReference: null,
    purchasedOn: null,
    sourceReference: "MB-204",
    originCountry: "GB",
    sowBy: "2027-12-31",
    hasPurchaseLink: false,
    hasProvenanceGap: false,
    provenanceGapReason: null,
    passportReady: true,
    provenanceComplete: true,
    isFinished: false,
    seedInitialAmount: 2,
    seedRemainingAmount: 2,
    seedUnit: "Packets",
    seedsPerPacket: 250,
    batchCount: 0,
    containerCount: 0,
    growingNow: 0,
    germinatedTotal: 0,
    lostTotal: 0,
    soldTotal: 0,
    notCounted: false,
    totalCost: 4.2,
    unitCost: null,
    traceabilityCodes: [],
    containerLabels: [],
    startedAt: "2026-12-01T09:00:00Z",
    latestActivityAt: "2026-12-01T09:00:00Z",
  };

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();

    if (path === "/api/account/me") {
      return route.fulfill({
        json: {
          id: "owner-1",
          name: "Sam",
          isOwner: true,
          isTeam: false,
          pictureAt: null,
        },
      });
    }
    if (path === "/api/bench/people") return route.fulfill({ json: null });
    if (path === "/api/settings/features") {
      return route.fulfill({
        json: [
          "Passports",
          "Invoices",
          "Purchases",
          "Jobs",
          "Costs",
          "MotherPlants",
          "BatchPhotos",
        ].map((feature) => ({ feature, on: true })),
      });
    }
    if (path === "/api/settings/vat-rates") {
      return route.fulfill({ json: { standard: 20, reduced: 5, changes: [] } });
    }
    if (path === "/api/settings/nursery") {
      return route.fulfill({ json: { vatRegistered: true } });
    }
    if (path === "/api/backups/status") {
      return route.fulfill({ json: { known: true, healthy: true } });
    }
    if (path === "/api/plants" && method === "GET") {
      return route.fulfill({
        json: [
          {
            id: plantId,
            commonName: "Tomato",
            variety: "Moneymaker",
            botanicalName: "Solanum lycopersicum",
            category: "Vegetable",
            position: "Full sun",
            watering: "Regular",
            hardiness: "Tender",
            xylellaHost: false,
            protectedVariety: false,
            vatBand: "Zero",
            archived: false,
            hasPhoto: true,
            prices: [],
          },
        ],
      });
    }
    if (path === `/api/plants/${plantId}/photo` && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "image/png",
        body: tinyPng,
      });
    }
    if (path === `/api/plants/${plantId}/card` && method === "GET") {
      return route.fulfill({
        json: {
          id: plantId,
          commonName: "Tomato",
          variety: "Moneymaker",
          botanicalName: "Solanum lycopersicum",
          category: "Vegetable",
          position: "Full sun",
          watering: "Regular",
          hardiness: "Tender",
          xylellaHost: false,
          protectedVariety: false,
          archived: false,
          hasPhoto: true,
          photoCredit: null,
          linkedToSpecies: false,
          family: null,
          nativeToUk: null,
          description: null,
          growing: null,
          notes: [],
          lookupUnavailable: false,
        },
      });
    }
    if (path === `/api/plants/${plantId}/family-tree` && method === "GET") {
      return route.fulfill({
        json: {
          linked: false,
          unavailable: false,
          lineage: [],
          relatives: [],
        },
      });
    }
    if (path === "/api/suppliers" && method === "GET") {
      return route.fulfill({
        json: [
          {
            id: supplierId,
            name: "Meadowbank Seeds",
            passportRegistrationNumber: "UK-54321",
            archived: false,
          },
        ],
      });
    }
    if (path === "/api/locations" && method === "GET") {
      return route.fulfill({
        json: [
          {
            id: placeId,
            name: "Seed Fridge",
            kind: "Store",
            parentId: null,
            archived: false,
            path: "Seed Fridge",
            photoIds: [],
          },
        ],
      });
    }
    if (path === "/api/seed-stock" && method === "GET") {
      const filterPlant = url.searchParams.get("plantId");
      if (filterPlant) {
        return route.fulfill({
          json: filterPlant === plantId ? [tomatoStock] : [],
        });
      }
      return route.fulfill({ json: [tomatoStock, sweetPeaStock] });
    }
    if (path === "/api/lifecycles" && method === "GET") {
      return route.fulfill({ json: [tomatoLifecycleSummary] });
    }
    if (path === `/api/lifecycles/seed-stock/${tomatoStockId}`) {
      return route.fulfill({
        json: {
          summary: tomatoLifecycleSummary,
          focusedBatchId: null,
          seedStock: tomatoStock,
          batches: [],
          containers: [],
          timeline: [
            {
              id: `seed-stock-${tomatoStockId}`,
              kind: "SeedStock",
              segment: "Office",
              occurredAt: "2026-12-01T09:00:00Z",
              stageLabel: "Seed store",
              headline: "Logged 2 packets into seed stock",
              delta: "2 packets left",
              detail: "Stored in Seed Fridge · Lot MB-204",
              actor: null,
              batchId: null,
              traceabilityCode: null,
              batchIds: [],
              containerId: null,
              containerLabel: null,
              eventId: null,
              eventType: null,
              quantity: null,
              costAmount: 4.2,
              editKind: "edit-seed-stock",
              actionNeeded: null,
              branches: [],
            },
          ],
        },
      });
    }
    return route.fulfill({ json: [] });
  });

  await page.goto("/");
  await page
    .locator(".sidebar")
    .getByRole("button", { name: "Seed store", exact: true })
    .click();

  await expect(page.getByRole("heading", { name: "Seed store" })).toBeVisible();
  const table = page.locator(".stock-grid").first();
  await expect(table).toBeVisible();

  const tomatoRow = page
    .locator(".stock-card")
    .filter({ hasText: "Tomato 'Moneymaker'" });
  await expect(tomatoRow).toBeVisible();
  const thumb = tomatoRow.locator("img.plant-thumb");
  await expect(thumb).toBeVisible();
  await expect(thumb).toHaveAttribute(
    "src",
    `/api/plants/${plantId}/photo?size=Small`,
  );
  await expect(tomatoRow.getByText("In stock")).toHaveCount(0);
  await expect(tomatoRow.getByText("2 packets left")).toBeVisible();
  await expect(tomatoRow.getByText("Meadowbank Seeds")).toBeVisible();
  await expect(tomatoRow.getByText("Seed Fridge")).toBeVisible();
  await expect(tomatoRow.getByText(/Sow by/)).toBeVisible();

  const sweetPeaRow = page
    .locator(".stock-card")
    .filter({ hasText: "Sweet Pea 'Matucana' 50 seeds" });
  await expect(sweetPeaRow).toBeVisible();
  await expect(
    sweetPeaRow.locator(".calm-pill", {
      hasText: "Not matched to a plant yet",
    }),
  ).toBeVisible();
  await expect(
    sweetPeaRow.getByRole("button", { name: "Plant info" }),
  ).toHaveCount(0);

  const tableOverflow = await page
    .locator(".seed-group")
    .first()
    .evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(tableOverflow).toBeLessThanOrEqual(1);
  const pageOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(pageOverflow).toBe(0);

  await expectAccessible(page, "Seed stock desktop list");

  // Open lifecycle directly from the desktop list row.
  await tomatoRow.getByRole("button", { name: "More", exact: true }).click();
  await tomatoRow.getByRole("button", { name: "See history" }).click();
  await expect(
    page.getByRole("list", { name: "Crop lifecycle timeline" }),
  ).toBeVisible();

  // Return to Seed store and open the plant's catalogue page via Plant info.
  await page
    .locator(".sidebar")
    .getByRole("button", { name: "Seed store", exact: true })
    .click();
  await expect(table).toBeVisible();
  await tomatoRow.getByRole("button", { name: "More", exact: true }).click();
  await tomatoRow.getByRole("button", { name: "Plant info" }).click();
  await expect(
    page.getByRole("heading", { name: "Tomato 'Moneymaker'" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Plants" }),
  ).toBeVisible();

  // Return to Seed store and start a batch prefilled from stock.
  await page
    .locator(".sidebar")
    .getByRole("button", { name: "Seed store", exact: true })
    .click();
  await expect(table).toBeVisible();
  await tomatoRow.getByRole("button", { name: "Sow from this" }).click();
  await expect(page.getByRole("heading", { name: "How many?" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Half", exact: true }),
  ).toBeVisible();
});

test("set-aside seed stock hides link and cost buttons while manually discarded stock keeps them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const setAsideId = "00000000-0000-0000-0000-000000000901";
  const manualDiscardId = "00000000-0000-0000-0000-000000000902";
  const base = {
    plantId: null,
    plantName: null,
    botanicalName: null,
    purchaseId: "00000000-0000-0000-0000-000000000910",
    purchaseLineId: "00000000-0000-0000-0000-000000000911",
    supplierId: null,
    supplierName: "Meadowbank Seeds",
    locationId: null,
    locationName: null,
    unit: "Packets",
    initialAmount: 1,
    remainingAmount: 0,
    usedAmount: 0,
    remainingUncertain: false,
    status: "Discarded",
    batchCount: 0,
    unitLocked: false,
    seedsPerPacket: null,
    packetSays: null,
    sourceReference: null,
    sowBy: null,
    originCountry: "GB",
    supplierDocumentRef: "INV-900",
    notes: null,
    financialVoided: true,
    passportRequirement: "NotRequired",
    hasValidPassport: false,
    netCost: null,
    vat: null,
    costAnswer: null,
    acquiredOn: null,
    createdAt: "2026-12-01T09:00:00Z",
    isClosed: true,
    balanceConfirmed: false,
    ownSavedSeed: false,
  };
  const setAsideStock = {
    ...base,
    id: setAsideId,
    description: "Set Aside Tomato Seed",
    setAside: true,
  };
  const manualStock = {
    ...base,
    id: manualDiscardId,
    description: "Manually Discarded Basil Seed",
    setAside: false,
  };

  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path === "/api/account/me") {
      return route.fulfill({
        json: {
          id: "owner-1",
          name: "Sam",
          isOwner: true,
          isTeam: false,
          pictureAt: null,
        },
      });
    }
    if (path === "/api/bench/people") return route.fulfill({ json: null });
    if (path === "/api/settings/features") {
      return route.fulfill({
        json: ["Purchases", "Costs"].map((feature) => ({ feature, on: true })),
      });
    }
    if (path === "/api/backups/status")
      return route.fulfill({ json: { known: true, healthy: true } });
    if (path === "/api/seed-stock") {
      return route.fulfill({
        json:
          url.searchParams.get("includeFinished") === "true"
            ? [setAsideStock, manualStock]
            : [],
      });
    }
    if (path === `/api/seed-stock/${setAsideId}`) {
      return route.fulfill({
        json: {
          item: setAsideStock,
          batches: [],
          adjustments: [],
          passports: [],
        },
      });
    }
    if (path === `/api/seed-stock/${manualDiscardId}`) {
      return route.fulfill({
        json: {
          item: manualStock,
          batches: [],
          adjustments: [],
          passports: [],
        },
      });
    }
    return route.fulfill({ json: [] });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Seed store", exact: true }).click();
  await page.getByRole("button", { name: /^Finished/ }).click();

  // Set-aside lot: shows the set-aside explanation, hides Link and Set cost.
  const setAsideCard = page.locator(".stock-card", {
    hasText: "Set Aside Tomato Seed",
  });
  await setAsideCard.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Open details" }).click();
  await expect(
    page.getByText(
      "The linked supplier invoice was changed or voided, so this unused seed was taken out of stock.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Say where it came from" }),
  ).toHaveCount(0);
  const more = page.getByRole("button", { name: /^More options for/ });
  await more.click();
  await expect(page.getByRole("button", { name: "See history" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Set cost" })).toHaveCount(0);

  // Manually discarded lot: does NOT say taken out of stock because of a purchase change, keeps Link and Set cost.
  await page.getByRole("button", { name: "Back to Seed store" }).click();
  await page.getByRole("button", { name: /^Finished/ }).click();
  const manualCard = page.locator(".stock-card", {
    hasText: "Manually Discarded Basil Seed",
  });
  await manualCard.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Open details" }).click();
  await expect(page.getByText("taken out of stock")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Say where it came from" }),
  ).toBeVisible();
  await more.click();
  await expect(page.getByRole("button", { name: "Set cost" })).toBeVisible();
});

test("on a phone Open lifecycle matches the width of adjacent action buttons in seed details", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const stockId = "00000000-0000-0000-0000-000000000811";
  const stock = {
    id: stockId,
    plantId: null,
    plantName: null,
    botanicalName: null,
    description: "Removed Tomato Seed",
    purchaseId: "00000000-0000-0000-0000-000000000812",
    purchaseLineId: "00000000-0000-0000-0000-000000000813",
    supplierId: "00000000-0000-0000-0000-000000000814",
    supplierName: "Moles Seeds",
    locationId: null,
    locationName: null,
    unit: "Packets",
    initialAmount: 1,
    remainingAmount: 0,
    usedAmount: 0,
    remainingUncertain: false,
    status: "Discarded",
    batchCount: 0,
    unitLocked: false,
    seedsPerPacket: null,
    packetSays: null,
    sourceReference: null,
    sowBy: null,
    originCountry: "GB",
    supplierDocumentRef: "INV-811",
    notes: null,
    financialVoided: true,
    setAside: true,
    ownSavedSeed: false,
    passportRequirement: "NotRequired",
    hasValidPassport: false,
    netCost: 3.5,
    vat: 0,
    costAnswer: null,
    acquiredOn: "2026-12-01",
    createdAt: "2026-12-01T09:00:00Z",
  };

  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path === "/api/account/me") {
      return route.fulfill({
        json: {
          id: "owner-1",
          name: "Sam",
          isOwner: true,
          isTeam: false,
          pictureAt: null,
        },
      });
    }
    if (path === "/api/bench/people") return route.fulfill({ json: null });
    if (path === "/api/assistant/status") {
      return route.fulfill({
        json: { canAsk: false, setUp: false, readsImages: false, spent: null },
      });
    }
    if (path === "/api/settings/features") {
      return route.fulfill({
        json: ["Purchases", "Costs"].map((feature) => ({ feature, on: true })),
      });
    }
    if (path === "/api/backups/status") {
      return route.fulfill({ json: { known: true, healthy: true } });
    }
    if (path === "/api/seed-stock") {
      return route.fulfill({
        json: url.searchParams.get("includeFinished") === "true" ? [stock] : [],
      });
    }
    if (path === `/api/seed-stock/${stockId}`) {
      return route.fulfill({
        json: { item: stock, batches: [], adjustments: [], passports: [] },
      });
    }
    return route.fulfill({ json: [] });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Seed store", exact: true }).click();
  await page.getByRole("button", { name: /^Finished/ }).click();
  const card = page.locator(".stock-card", { hasText: "Removed Tomato Seed" });
  await card.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("button", { name: "Open details" }).click();

  await page.getByRole("button", { name: /^More options for/ }).click();
  const editBtn = page.getByRole("button", { name: "Edit details" });
  const lifecycleBtn = page.getByRole("button", { name: "See history" });
  const purchaseBtn = page.getByRole("button", {
    name: "Open supplier invoice",
  });
  await expect(editBtn).toBeVisible();
  await expect(lifecycleBtn).toBeVisible();
  await expect(purchaseBtn).toBeVisible();

  const editBox = await editBtn.boundingBox();
  const lifecycleBox = await lifecycleBtn.boundingBox();
  const purchaseBox = await purchaseBtn.boundingBox();
  expect(editBox).not.toBeNull();
  expect(lifecycleBox).not.toBeNull();
  expect(purchaseBox).not.toBeNull();
  expect(Math.abs(lifecycleBox!.width - editBox!.width)).toBeLessThanOrEqual(2);
  expect(
    Math.abs(lifecycleBox!.width - purchaseBox!.width),
  ).toBeLessThanOrEqual(2);
});
