import { expectSelectedHoverContrast } from "./hover-contrast";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

test("Lifecycles pipeline and external-spine timeline support lookup, gap filtering and inline editing", async ({
  page,
}) => {
  const stockId = "01940000-0000-7000-8000-000000000001";
  const batchId = "01940000-0000-7000-8000-000000000002";
  const gapBatchId = "01940000-0000-7000-8000-000000000003";
  const containerId = "01940000-0000-7000-8000-000000000004";
  const plantId = "01940000-0000-7000-8000-000000000010";
  const locationId = "01940000-0000-7000-8000-000000000020";

  let savedLot = "YS-442";
  const summary = () => ({
    kind: "seed-stock",
    id: stockId,
    title: "Salvia splendens",
    variety: "Piccolo",
    botanicalName: "Salvia splendens",
    plantId,
    hasPhoto: false,
    stage: "Ready",
    source: "SeedLot",
    supplierId: "01940000-0000-7000-8000-000000000030",
    supplierName: "Yorkshire Seeds",
    purchaseId: "01940000-0000-7000-8000-000000000040",
    purchaseReference: "YS17389",
    purchasedOn: "2026-10-25",
    sourceReference: savedLot,
    originCountry: "GB",
    sowBy: "2028-12-31",
    hasPurchaseLink: true,
    hasProvenanceGap: false,
    provenanceGapReason: null,
    passportReady: true,
    provenanceComplete: true,
    isFinished: false,
    seedInitialAmount: 2,
    seedRemainingAmount: 1,
    seedUnit: "Packets",
    seedsPerPacket: 100,
    batchCount: 1,
    containerCount: 1,
    growingNow: 64,
    germinatedTotal: 78,
    lostTotal: 6,
    soldTotal: 8,
    notCounted: false,
    totalCost: 7.3,
    unitCost: 0.1,
    traceabilityCodes: ["B000142"],
    containerLabels: ["C000088"],
    startedAt: "2026-10-25T00:00:00Z",
    latestActivityAt: "2026-12-04T10:00:00Z",
  });

  const gapSummary = {
    kind: "batch",
    id: gapBatchId,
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
  };

  const inputs: unknown[] = [];
  const compostId = "01940000-0000-7000-8000-000000000022";
  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    if (path === "/api/consumables")
      return route.fulfill({
        json: [
          { id: compostId, name: "Compost", unit: "litres", quantity: 100 },
        ],
      });
    if (path === `/api/batches/${batchId}/inputs`) {
      inputs.push(req.postDataJSON());
      return route.fulfill({ status: 204 });
    }

    if (req.method() === "PUT" && path === `/api/seed-stock/${stockId}`) {
      const body = req.postDataJSON() as { sourceReference?: string | null };
      savedLot = body.sourceReference ?? "";
      await route.fulfill({ status: 204 });
      return;
    }

    const routes: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/attention": { total: 0, groups: [] },
      "/api/features": [],
      "/api/plants": [
        {
          id: plantId,
          commonName: "Salvia splendens",
          variety: "Piccolo",
          botanicalName: "Salvia splendens",
          archived: false,
          hasPhoto: false,
        },
      ],
      "/api/locations": [
        {
          id: locationId,
          name: "Seed Fridge",
          kind: "Store",
          parentId: null,
          archived: false,
        },
      ],
      "/api/production": [],
      "/api/lifecycles": [summary(), gapSummary],
      [`/api/lifecycles/seed-stock/${stockId}`]: {
        summary: summary(),
        focusedBatchId: null,
        seedStock: {
          id: stockId,
          plantId,
          plantName: "Salvia splendens 'Piccolo'",
          botanicalName: "Salvia splendens",
          description: "Salvia Piccolo 100 seeds",
          purchaseId: "01940000-0000-7000-8000-000000000040",
          purchaseLineId: "01940000-0000-7000-8000-000000000041",
          supplierId: "01940000-0000-7000-8000-000000000030",
          supplierName: "Yorkshire Seeds",
          locationId,
          locationName: "Seed Fridge",
          unit: "Packets",
          initialAmount: 2,
          remainingAmount: 1,
          usedAmount: 1,
          remainingUncertain: false,
          status: "PartlySown",
          batchCount: 1,
          unitLocked: true,
          seedsPerPacket: 100,
          packetSays: "100 seeds",
          sourceReference: savedLot,
          sowBy: "2028-12-31",
          originCountry: "GB",
          supplierDocumentRef: null,
          notes: null,
          financialVoided: false,
          passportRequirement: "None",
          hasValidPassport: false,
          netCost: 3.18,
          vat: 0,
          costAnswer: "Amount",
          acquiredOn: "2026-10-25",
          createdAt: "2026-10-25T10:00:00Z",
        },
        batches: [
          {
            batchId,
            traceabilityCode: "B000142",
            plantId,
            plantName: "Salvia splendens 'Piccolo'",
            source: "SeedLot",
            startedAt: "2026-11-02T09:00:00Z",
            seedStockUsed: 1,
            originCountry: "GB",
            sourceReference: savedLot,
            sowBy: "2028-12-31",
            supplierId: "01940000-0000-7000-8000-000000000030",
            supplierName: "Yorkshire Seeds",
            hasPurchaseLink: true,
            growingNow: 64,
            lostTotal: 6,
            soldTotal: 8,
          },
        ],
        containers: [
          {
            containerId,
            labelCode: "C000088",
            kind: "PotGroup",
            batchId,
            traceabilityCode: "B000142",
            quantity: 64,
            notCounted: false,
            stage: "Ready",
            locationId,
            locationName: "Tunnel 2",
            potSizeId: null,
            potSizeName: "9cm",
          },
        ],
        timeline: [
          {
            id: "purchase-1",
            kind: "Purchase",
            segment: "Office",
            occurredAt: "2026-10-25T00:00:00Z",
            stageLabel: "Purchase invoice",
            headline: "Bought from Yorkshire Seeds",
            delta: "£3.18",
            detail: "Invoice YS17389 · Net £3.18 + VAT £0.00",
            actor: null,
            batchId: null,
            traceabilityCode: null,
            batchIds: [],
            containerId: null,
            containerLabel: null,
            eventId: null,
            eventType: null,
            quantity: null,
            costAmount: 3.18,
            editKind: "open-purchase",
            actionNeeded: null,
            branches: [],
          },
          {
            id: "seed-stock-1",
            kind: "SeedStock",
            segment: "Office",
            occurredAt: "2026-10-25T10:00:00Z",
            stageLabel: "Seed store",
            headline: "Logged 2 packets into seed stock",
            delta: "1 packet left",
            detail: `Stored in Seed Fridge · Lot ${savedLot}`,
            actor: null,
            batchId: null,
            traceabilityCode: null,
            batchIds: [],
            containerId: null,
            containerLabel: null,
            eventId: null,
            eventType: null,
            quantity: null,
            costAmount: 3.18,
            editKind: "edit-seed-stock",
            actionNeeded: null,
            branches: [],
          },
          {
            id: "event-1",
            kind: "WorkEvent",
            segment: "Growing",
            occurredAt: "2026-11-28T11:00:00Z",
            stageLabel: "Potted on",
            headline: "Potted on into 9cm",
            delta: "64 potted",
            detail: "Batch B000142 · Container C000088 · Tunnel 2",
            actor: "Scott",
            batchId,
            traceabilityCode: "B000142",
            batchIds: [batchId],
            containerId,
            containerLabel: "C000088",
            eventId: "01940000-0000-7000-8000-000000000099",
            eventType: "PottedOn",
            quantity: 64,
            costAmount: null,
            editKind: "count-container",
            actionNeeded: null,
            branches: [],
          },
        ],
      },
    };
    const body = routes[path];
    await route.fulfill({ json: body !== undefined ? body : [] });
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Production" })
    .click();

  await expect(page.getByRole("heading", { name: "Production" })).toBeVisible();
  // No 5-tab bar under Production.
  await expect(page.locator(".hub-nav")).toHaveCount(0);
  await expect(page.getByText("Salvia splendens 'Piccolo'")).toBeVisible();
  await expect(page.getByText("Courgette 'Romanesco'")).toBeVisible();

  // Open the 4-step Add invoice or seed wizard and check accessibility + no overflow.
  await page
    .getByRole("button", { name: "Add invoice or seed" })
    .first()
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Add invoice or seed",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Add invoice or seed steps" }),
  ).toBeVisible();
  await expectAccessible(page, "New plant lifecycle wizard (phone)");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Cancel" }).click();

  // Filter down to provenance gaps and then look up by invoice reference.
  const prodFilters = page.getByRole("button", { name: /^Filters/ });
  if (await prodFilters.isVisible()) {
    await prodFilters.click();
  }
  await page.getByRole("button", { name: "Missing details (1)" }).click();
  await expect(page.getByText("Courgette 'Romanesco'")).toBeVisible();
  await expect(page.getByText("Salvia splendens 'Piccolo'")).toHaveCount(0);

  await page.getByRole("button", { name: "Missing details (1)" }).click();
  await page
    .getByLabel("Look up by plant, invoice reference, batch or tray ID")
    .fill("YS17389");
  await expect(page.getByText("Salvia splendens 'Piccolo'")).toBeVisible();
  await expect(page.getByText("Courgette 'Romanesco'")).toHaveCount(0);

  await expect(
    page.locator(".lifecycle-path [aria-current='step']"),
  ).toContainText("Ready to sell");
  await expectAccessible(page, "Lifecycles overview (phone)");

  // Open the timeline and edit seed stock inline.
  await page.getByRole("button", { name: "Open batch" }).click();
  await expect(
    page.getByRole("list", { name: "Crop lifecycle timeline" }),
  ).toBeVisible();
  await expect(page.getByText("Bought from Yorkshire Seeds")).toBeVisible();
  await expect(
    page.getByText("Logged 2 packets into seed stock"),
  ).toBeVisible();

  await expect(
    page.locator(".lifecycle-milestone-rail li[aria-current='step']"),
  ).toContainText("Ready to sell");
  await expect(
    page.locator(".lifecycle-milestone-rail li").filter({ hasText: "8 sold" }),
  ).toContainText("Recorded");

  await page.getByRole("button", { name: "Edit seed packet" }).click();
  await expect(page.getByLabel("Lot or reference")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.getByLabel("Lot or reference").fill("YS-999");
  await page.getByRole("button", { name: "Save seed details" }).click();
  await expect(
    page.getByText("Stored in Seed Fridge · Lot YS-999"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Record supplies used" }).click();
  await page.getByLabel("What did you use?").selectOption(compostId);
  await page.getByLabel("Amount (litres)").fill("12.5");
  await expectAccessible(page, "Supplies used on a batch");
  await page.screenshot({ path: "build/peek/input-phone.png", fullPage: true });
  await page.getByRole("button", { name: "Record use", exact: true }).click();
  await expect.poll(() => inputs.length).toBe(1);
  expect(inputs[0]).toMatchObject({
    consumableId: compostId,
    quantity: 12.5,
    estimated: true,
  });
  await page.getByRole("button", { name: "Record supplies used" }).click();
  await page.getByLabel("What did you use?").selectOption(compostId);
  await page.getByRole("button", { name: "Record use", exact: true }).click();
  await expect.poll(() => inputs.length).toBe(2);
  expect(inputs[1]).toMatchObject({ consumableId: compostId, quantity: null });

  await expectAccessible(page, "Lifecycle timeline (phone)");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expectAccessible(page, "Lifecycle timeline (desktop)");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("New plant lifecycle wizard creates an invoice with exact VAT, locks Step 1 against duplicates, and opens the live timeline", async ({
  page,
}) => {
  const supplierId = "01940000-0000-7000-8000-000000000031";
  const plantId = "01940000-0000-7000-8000-000000000011";
  const purchaseId = "01940000-0000-7000-8000-000000000041";
  const stockId = "01940000-0000-7000-8000-000000000051";

  let postedPurchase: {
    id: string;
    lines: { netCost: number; vat: number; description: string }[];
  } | null = null;
  let matchedPlantId: string | null = null;

  const makeStock = () => ({
    id: stockId,
    plantId: matchedPlantId,
    plantName: matchedPlantId ? "Garlic 'Provence Wight'" : null,
    botanicalName: matchedPlantId ? "Allium sativum" : null,
    description: "Garlic Provence Wight",
    purchaseId,
    purchaseLineId: "01940000-0000-7000-8000-000000000042",
    supplierId,
    supplierName: "Simply Seed",
    locationId: null,
    locationName: null,
    unit: "Packets",
    initialAmount: 2,
    remainingAmount: 2,
    usedAmount: 0,
    remainingUncertain: false,
    status: "Held",
    batchCount: 0,
    unitLocked: false,
    seedsPerPacket: null,
    packetSays: null,
    sourceReference: null,
    sowBy: null,
    originCountry: "GB",
    supplierDocumentRef: "SS299422",
    notes: null,
    financialVoided: false,
    passportRequirement: "None",
    hasValidPassport: false,
    netCost: 6.5,
    vat: 1.3,
    costAnswer: "Amount",
    acquiredOn: "2026-10-14",
    createdAt: "2026-12-05T10:00:00Z",
  });

  const makeSummary = () => ({
    kind: "seed-stock",
    id: stockId,
    title: matchedPlantId ? "Garlic" : "Garlic Provence Wight",
    variety: matchedPlantId ? "Provence Wight" : null,
    botanicalName: matchedPlantId ? "Allium sativum" : null,
    plantId: matchedPlantId,
    hasPhoto: false,
    stage: "SeedStore",
    source: "SeedLot",
    supplierId,
    supplierName: "Simply Seed",
    purchaseId,
    purchaseReference: "SS299422",
    purchasedOn: "2026-10-14",
    sourceReference: null,
    originCountry: "GB",
    sowBy: null,
    hasPurchaseLink: true,
    hasProvenanceGap: matchedPlantId === null,
    provenanceGapReason: matchedPlantId === null ? "MissingPlant" : null,
    passportReady: false,
    provenanceComplete: matchedPlantId !== null,
    isFinished: false,
    seedInitialAmount: 2,
    seedRemainingAmount: 2,
    seedUnit: "Packets",
    seedsPerPacket: null,
    batchCount: 0,
    containerCount: 0,
    growingNow: 0,
    germinatedTotal: 0,
    lostTotal: 0,
    soldTotal: 0,
    notCounted: false,
    totalCost: 6.5,
    unitCost: null,
    traceabilityCodes: [],
    containerLabels: [],
    startedAt: "2026-10-14T00:00:00Z",
    latestActivityAt: "2026-12-05T10:00:00Z",
  });

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;

    if (req.method() === "POST" && path === "/api/purchases") {
      postedPurchase = req.postDataJSON() as typeof postedPurchase;
      await route.fulfill({ status: 201, json: { id: purchaseId } });
      return;
    }

    if (req.method() === "PUT" && path === `/api/seed-stock/${stockId}`) {
      const body = req.postDataJSON() as { plantId?: string | null };
      matchedPlantId = body.plantId ?? null;
      await route.fulfill({ status: 204 });
      return;
    }

    if (path === "/api/seed-stock") {
      await route.fulfill({ json: postedPurchase ? [makeStock()] : [] });
      return;
    }

    if (path === `/api/seed-stock/${stockId}`) {
      await route.fulfill({ json: { item: makeStock(), adjustments: [] } });
      return;
    }

    if (path === `/api/purchases/${purchaseId}`) {
      await route.fulfill({
        json: {
          id: purchaseId,
          supplierId,
          supplierName: "Simply Seed",
          purchasedOn: "2026-10-14",
          reference: "SS299422",
          voided: false,
          lines: [
            {
              id: "01940000-0000-7000-8000-000000000042",
              description: "Garlic Provence Wight",
              quantity: 2,
              netCost: 6.5,
              vat: 1.3,
              kind: "Seed",
              batchCount: 0,
              seedStockId: stockId,
            },
          ],
        },
      });
      return;
    }

    if (path === `/api/lifecycles/seed-stock/${stockId}`) {
      await route.fulfill({
        json: {
          summary: makeSummary(),
          focusedBatchId: null,
          seedStock: makeStock(),
          batches: [],
          containers: [],
          timeline: [
            {
              id: "purchase-1",
              kind: "Purchase",
              segment: "Office",
              occurredAt: "2026-10-14T00:00:00Z",
              stageLabel: "Purchase invoice",
              headline: "Bought from Simply Seed",
              delta: "£6.50",
              detail: "Invoice SS299422 · Net £6.50 + VAT £1.30",
              actor: null,
              batchId: null,
              traceabilityCode: null,
              batchIds: [],
              containerId: null,
              containerLabel: null,
              eventId: null,
              eventType: null,
              quantity: null,
              costAmount: 6.5,
              editKind: "open-purchase",
              actionNeeded: null,
              branches: [],
            },
            {
              id: `seed-stock-${stockId}`,
              kind: "SeedStock",
              segment: "Office",
              occurredAt: "2026-12-05T10:00:00Z",
              stageLabel: "Seed store",
              headline: "Logged 2 packets into seed stock",
              delta: "2 packets left",
              detail: "Garlic Provence Wight",
              actor: null,
              batchId: null,
              traceabilityCode: null,
              batchIds: [],
              containerId: null,
              containerLabel: null,
              eventId: null,
              eventType: null,
              quantity: null,
              costAmount: 6.5,
              editKind: "edit-seed-stock",
              actionNeeded: matchedPlantId ? null : "MissingPlant",
              branches: [],
            },
          ],
        },
      });
      return;
    }

    const routes: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/settings/features": [],
      "/api/settings/vat-rates": { standard: 20, reduced: 5, changes: [] },
      "/api/suppliers": [
        { id: supplierId, name: "Simply Seed", archived: false },
      ],
      "/api/plants": [
        {
          id: plantId,
          commonName: "Garlic",
          variety: "Provence Wight",
          botanicalName: "Allium sativum",
          archived: false,
          hasPhoto: false,
        },
      ],
      "/api/locations": [],
      "/api/purchases": [],
      "/api/lifecycles": postedPurchase ? [makeSummary()] : [],
    };
    const body = routes[path];
    await route.fulfill({ json: body !== undefined ? body : [] });
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Production" })
    .click();
  await page
    .getByRole("button", { name: "Add invoice or seed" })
    .first()
    .click();

  // Check contrast & accessibility on Step 1 with the default selected origin card.
  await expectAccessible(page, "New plant lifecycle wizard Step 1");
  await page.getByRole("button", { name: "Type it in yourself" }).click();

  await page
    .getByRole("combobox", { name: "Supplier", exact: true })
    .selectOption(supplierId);
  await page.getByLabel("Invoice reference").fill("SS299422");
  await page.getByLabel("Description").fill("Garlic Provence Wight");
  await page.getByLabel("Qty").fill("2");
  await page.getByLabel("Net (£)").fill("£6.50");
  await page.getByLabel("VAT rate").selectOption("20");
  await expect(
    page.getByText("Total: £7.80 (Net £6.50 + VAT £1.30)"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Save and continue" }).click();

  // Exact £ amount and VAT saved, and Back to Step 1 is locked so retries cannot duplicate.
  expect(postedPurchase?.lines[0]?.netCost).toBe(6.5);
  expect(postedPurchase?.lines[0]?.vat).toBe(1.3);
  await expect(
    page.getByRole("button", { name: "Back to Step 1" }),
  ).toHaveCount(0);

  // Leave unmatched in Step 2 first so we verify the calm seed-store timeline and Match plant beside Sow.
  await page.getByRole("button", { name: "Save and continue" }).click();
  await page.getByRole("button", { name: /Keep in Seed store/ }).click();

  // Live timeline opens cleanly in seed store without an amber "Action needed on this step" box; Match plant sits beside Sow.
  await expect(page.getByText("Currently in seed store")).toBeVisible();
  await expect(page.locator(".lifecycle-stop").nth(1)).toHaveAttribute(
    "aria-current",
    "step",
  );
  const cards = page.locator(".lifecycle-timeline > li");
  await expect(cards.nth(0)).toContainText("Bought from Simply Seed");
  await expect(cards.nth(1)).toContainText("Logged 2 packets into seed stock");
  await expect(cards.nth(1)).not.toContainText("Action needed on this step");
  await expect(
    cards.nth(1).getByRole("button", { name: "Match plant" }),
  ).toHaveCount(0);
  await expect(
    cards.nth(2).getByRole("button", { name: "Sow from this seed" }),
  ).toBeVisible();
  await expect(
    cards.nth(2).getByRole("button", { name: "Match plant" }),
  ).toBeVisible();

  // Match the seed stock to an existing plant right beside Sow from this seed through SeedPlantPicker.
  await cards.nth(2).getByRole("button", { name: "Match plant" }).click();
  await expect(
    cards.nth(2).getByRole("button", { name: "Close" }),
  ).toBeVisible();
  await cards
    .nth(2)
    .getByRole("button", { name: /Garlic 'Provence Wight'/ })
    .click();
  await expect(
    cards.nth(2).getByRole("button", { name: "Change plant" }),
  ).toBeVisible();
  await expect(
    cards.nth(2).getByRole("button", { name: "Clear" }),
  ).toBeVisible();
  await cards.nth(2).getByRole("button", { name: "Save plant match" }).click();
  await expect(
    cards.nth(2).getByRole("button", { name: "Match plant" }),
  ).toHaveCount(0);
});

test("Production search bar, unsown seed cards and rich plant search picker work cleanly", async ({
  page,
}) => {
  const stockId = "01940000-0000-7000-8000-000000000061";
  const speciesId = "01940000-0000-7000-8000-000000000071";
  const createdPlantId = "01940000-0000-7000-8000-000000000081";
  const growingBatchId = "01940000-0000-7000-8000-000000000062";

  let matchedPlantId: string | null = null;
  let fromSpeciesCalled = false;
  const cataloguePlants: Array<{
    id: string;
    commonName: string;
    variety: string | null;
    botanicalName: string | null;
    archived: boolean;
    hasPhoto: boolean;
    vatBand: string;
    protectedVariety: boolean;
    prices: unknown[];
  }> = [];

  const unsownSummary = () => ({
    kind: "seed-stock",
    id: stockId,
    title: matchedPlantId ? "Foxglove" : "Foxglove Excelsior",
    variety: null,
    botanicalName: matchedPlantId ? "Digitalis purpurea" : null,
    plantId: matchedPlantId,
    hasPhoto: false,
    stage: "SeedStore",
    source: "SeedLot",
    supplierId: "01940000-0000-7000-8000-000000000032",
    supplierName: "Chiltern Seeds",
    purchaseId: "01940000-0000-7000-8000-000000000042",
    purchaseReference: "CS-8821",
    purchasedOn: "2026-11-12",
    sourceReference: null,
    originCountry: "GB",
    sowBy: null,
    hasPurchaseLink: true,
    hasProvenanceGap: matchedPlantId === null,
    provenanceGapReason: matchedPlantId === null ? "MissingPlant" : null,
    passportReady: false,
    provenanceComplete: matchedPlantId !== null,
    isFinished: false,
    seedInitialAmount: 1,
    seedRemainingAmount: 1,
    seedUnit: "Packets",
    seedsPerPacket: 200,
    batchCount: 0,
    containerCount: 0,
    growingNow: 0,
    germinatedTotal: 0,
    lostTotal: 0,
    soldTotal: 0,
    notCounted: false,
    totalCost: 2.95,
    unitCost: null,
    traceabilityCodes: [],
    containerLabels: [],
    startedAt: "2026-11-12T00:00:00Z",
    latestActivityAt: "2026-11-12T09:00:00Z",
  });

  const sownGrowingSummary = {
    kind: "batch",
    id: growingBatchId,
    title: "Sweet Pea",
    variety: "Matucana",
    botanicalName: "Lathyrus odoratus",
    plantId: "01940000-0000-7000-8000-000000000099",
    hasPhoto: false,
    stage: "Sown",
    source: "SeedLot",
    supplierId: null,
    supplierName: "Chiltern Seeds",
    purchaseId: null,
    purchaseReference: null,
    purchasedOn: null,
    sourceReference: null,
    originCountry: "GB",
    sowBy: null,
    hasPurchaseLink: true,
    hasProvenanceGap: false,
    provenanceGapReason: null,
    passportReady: false,
    provenanceComplete: true,
    isFinished: false,
    seedInitialAmount: null,
    seedRemainingAmount: null,
    seedUnit: null,
    seedsPerPacket: null,
    batchCount: 1,
    containerCount: 1,
    growingNow: 24,
    germinatedTotal: 0,
    lostTotal: 0,
    soldTotal: 0,
    notCounted: false,
    totalCost: 3.4,
    unitCost: null,
    traceabilityCodes: ["B000201"],
    containerLabels: ["C000120"],
    startedAt: "2026-11-20T00:00:00Z",
    latestActivityAt: "2026-11-20T09:00:00Z",
  };

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;

    if (path === "/api/species/search") {
      await route.fulfill({
        json: {
          plants: [],
          species: [
            {
              id: speciesId,
              commonName: "Foxglove",
              scientificName: "Digitalis purpurea",
              hasPhoto: false,
              photoCredit: null,
            },
          ],
          onlineUnavailable: false,
        },
      });
      return;
    }

    if (path === `/api/species/${speciesId}/details`) {
      await route.fulfill({
        json: {
          suggestedPosition: "Partial shade",
          suggestedWatering: "Keep moist",
          suggestedHardiness: "Hardy",
        },
      });
      return;
    }

    if (req.method() === "POST" && path === "/api/plants/from-species") {
      fromSpeciesCalled = true;
      cataloguePlants.push({
        id: createdPlantId,
        commonName: "Foxglove",
        variety: null,
        botanicalName: "Digitalis purpurea",
        archived: false,
        hasPhoto: false,
        vatBand: "Standard",
        protectedVariety: false,
        prices: [],
      });
      await route.fulfill({ status: 200, json: { id: createdPlantId } });
      return;
    }

    if (req.method() === "PUT" && path === `/api/seed-stock/${stockId}`) {
      const body = req.postDataJSON() as { plantId?: string | null };
      matchedPlantId = body.plantId ?? null;
      await route.fulfill({ status: 204 });
      return;
    }

    if (path === `/api/lifecycles/seed-stock/${stockId}`) {
      await route.fulfill({
        json: {
          summary: unsownSummary(),
          focusedBatchId: null,
          seedStock: {
            id: stockId,
            plantId: matchedPlantId,
            plantName: matchedPlantId ? "Foxglove" : null,
            botanicalName: matchedPlantId ? "Digitalis purpurea" : null,
            description: "Foxglove Excelsior",
            purchaseId: "01940000-0000-7000-8000-000000000042",
            purchaseLineId: "01940000-0000-7000-8000-000000000043",
            supplierId: "01940000-0000-7000-8000-000000000032",
            supplierName: "Chiltern Seeds",
            locationId: null,
            locationName: null,
            unit: "Packets",
            initialAmount: 1,
            remainingAmount: 1,
            usedAmount: 0,
            remainingUncertain: false,
            status: "Held",
            batchCount: 0,
            unitLocked: false,
            seedsPerPacket: 200,
            packetSays: "200 seeds",
            sourceReference: null,
            sowBy: null,
            originCountry: "GB",
            supplierDocumentRef: "CS-8821",
            notes: null,
            financialVoided: false,
            passportRequirement: "None",
            hasValidPassport: false,
            netCost: 2.95,
            vat: 0,
            costAnswer: "Amount",
            acquiredOn: "2026-11-12",
            createdAt: "2026-11-12T09:00:00Z",
          },
          batches: [],
          containers: [],
          timeline: [
            {
              id: `seed-stock-${stockId}`,
              kind: "SeedStock",
              segment: "Office",
              occurredAt: "2026-11-12T09:00:00Z",
              stageLabel: "Seed store",
              headline: "Logged 1 packet into seed stock",
              delta: "1 packet left",
              detail: "Foxglove Excelsior",
              actor: null,
              batchId: null,
              traceabilityCode: null,
              batchIds: [],
              containerId: null,
              containerLabel: null,
              eventId: null,
              eventType: null,
              quantity: null,
              costAmount: 2.95,
              editKind: "edit-seed-stock",
              actionNeeded: matchedPlantId ? null : "MissingPlant",
              branches: [],
            },
          ],
        },
      });
      return;
    }

    const routes: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/features": [],
      "/api/plants": cataloguePlants,
      "/api/locations": [],
      "/api/lifecycles": [unsownSummary(), sownGrowingSummary],
    };
    const body = routes[path];
    await route.fulfill({ json: body !== undefined ? body : [] });
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("button", { name: "Production" })
    .click();

  // Search bar sits in a single horizontal row (icon beside input, not stacked).
  const searchBox = page.locator(".list-search-box");
  const searchStyle = await searchBox.evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      flexDirection: cs.flexDirection,
      height: el.getBoundingClientRect().height,
    };
  });
  expect(searchStyle.flexDirection).toBe("row");
  expect(searchStyle.height).toBeLessThanOrEqual(56);

  // Switch from default desktop table to rich list to inspect unsown seed cards.
  await page.getByRole("button", { name: "List", exact: true }).click();

  // Unsown seed store card has a solid border, airy metadata strip, and inline prompt without zero-filled growing cells.
  const unsownCard = page
    .locator(".lifecycle-row-card")
    .filter({ hasText: "Foxglove Excelsior" });
  const borderStyle = await unsownCard.evaluate(
    (el) => getComputedStyle(el).borderTopStyle,
  );
  expect(borderStyle).toBe("solid");
  await expect(unsownCard).toContainText("1 packet");
  await expect(unsownCard).toContainText("£2.95");
  await expect(unsownCard).toContainText("Chiltern Seeds · Invoice CS-8821");
  await expect(unsownCard).toContainText("Needs a plant match");
  await expect(unsownCard).not.toContainText("Bought 1 packet");
  await expect(unsownCard.locator(".lifecycle-mini-funnel")).toHaveCount(0);

  // Growing card shows "None yet" instead of a bare "-" and tray/batch code chips.
  const growingCard = page
    .locator(".lifecycle-row-card")
    .filter({ hasText: "Sweet Pea 'Matucana'" });
  await expect(growingCard).toContainText("None yet");
  await expect(growingCard).toContainText("C000120");
  await expect(growingCard).toContainText("B000201");

  await expectAccessible(page, "Production overview (desktop)");

  // Open unsown timeline, check Edit seed stock has full-width Notes, then match via Next row beside Sow.
  await unsownCard.getByRole("button", { name: "See history" }).click();
  await page.getByRole("button", { name: "Edit seed packet" }).click();

  // Notes field spans the full width of the inline editor grid.
  const gridBox = await page.locator(".lifecycle-edit-grid").boundingBox();
  const notesBox = await page.getByLabel("Notes").boundingBox();
  expect(gridBox).not.toBeNull();
  expect(notesBox).not.toBeNull();
  expect(notesBox!.width / gridBox!.width).toBeGreaterThan(0.9);
  await page.getByRole("button", { name: "Close" }).click();

  // Match plant sits in the Next row beside Sow from this seed.
  const nextCard = page.locator(".next-card");
  await expect(
    nextCard.getByRole("button", { name: "Sow from this seed" }),
  ).toBeVisible();
  await nextCard.getByRole("button", { name: "Match plant" }).click();

  await nextCard
    .getByLabel("Search your plants or add one from the plant lists")
    .fill("Foxglove");
  await nextCard
    .getByRole("button", { name: /Foxglove Digitalis purpurea/ })
    .click();
  await expect(
    nextCard.getByText("Confirm details for this new plant"),
  ).toBeVisible();
  await expect(nextCard.getByLabel("Common name")).toHaveValue("Foxglove");
  await nextCard.getByRole("button", { name: "Add and select plant" }).click();

  await expect(
    nextCard.getByRole("button", { name: "Change plant" }),
  ).toBeVisible();
  expect(fromSpeciesCalled).toBe(true);
  await expect(nextCard.getByText("Digitalis purpurea")).toBeVisible();
  await nextCard.getByRole("button", { name: "Save plant match" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Seed packet details saved." }),
  ).toBeVisible();
  expect(matchedPlantId).toBe(createdPlantId);
});

test("Confirming own or leftover seed on lifecycle timeline clears MissingInvoice at iPhone width", async ({
  page,
}) => {
  const batchId = "01940000-0000-7000-8000-000000000101";
  const plantId = "01940000-0000-7000-8000-000000000110";
  const containerId = "01940000-0000-7000-8000-000000000120";
  let postedCost: { kind?: string; answer?: string } | null = null;
  let confirmed = false;

  const makeSummary = () => ({
    kind: "batch",
    id: batchId,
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
    hasProvenanceGap: !confirmed,
    provenanceGapReason: confirmed ? null : "MissingInvoice",
    passportReady: true,
    provenanceComplete: confirmed,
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
    totalCost: confirmed ? 0 : null,
    unitCost: confirmed ? 0 : null,
    traceabilityCodes: ["B000149"],
    containerLabels: ["C000094"],
    startedAt: "2026-11-30T00:00:00Z",
    latestActivityAt: "2026-11-30T09:00:00Z",
  });

  const makeTimeline = () => {
    const items: Array<Record<string, unknown>> = [];
    if (!confirmed) {
      items.push({
        id: "gap-origin",
        kind: "ProvenanceGap",
        segment: "Office",
        occurredAt: "2026-11-30T00:00:00Z",
        stageLabel: "Provenance gap",
        headline: "No supplier invoice linked yet",
        delta: "Missing link",
        detail:
          "Link a supplier invoice or seed lot, or confirm this was own or leftover seed with no invoice.",
        actor: null,
        batchId,
        traceabilityCode: "B000149",
        batchIds: [batchId],
        containerId: null,
        containerLabel: null,
        eventId: null,
        eventType: null,
        quantity: null,
        costAmount: null,
        editKind: "link-source",
        actionNeeded: "MissingInvoice",
        branches: [],
      });
    } else {
      items.push({
        id: "cost-own-seed",
        kind: "BatchCost",
        segment: "Office",
        occurredAt: "2026-11-30T00:05:00Z",
        stageLabel: "Seed origin",
        headline: "Confirmed own or leftover seed",
        delta: "£0.00",
        detail: "Batch B000149 · Recorded with no supplier invoice",
        actor: "Test owner",
        batchId,
        traceabilityCode: "B000149",
        batchIds: [batchId],
        containerId: null,
        containerLabel: null,
        eventId: null,
        eventType: null,
        quantity: null,
        costAmount: 0,
        editKind: null,
        actionNeeded: null,
        branches: [],
      });
    }
    items.push({
      id: "event-sown",
      kind: "WorkEvent",
      segment: "Growing",
      occurredAt: "2026-11-30T09:00:00Z",
      stageLabel: "Sown",
      headline: "Sown into C000094",
      delta: "25 seeds",
      detail: "Batch B000149 · Container C000094",
      actor: "Test owner",
      batchId,
      traceabilityCode: "B000149",
      batchIds: [batchId],
      containerId,
      containerLabel: "C000094",
      eventId: "01940000-0000-7000-8000-000000000130",
      eventType: "Sown",
      quantity: 25,
      costAmount: null,
      editKind: "edit-batch",
      actionNeeded: null,
      branches: [],
    });
    return items;
  };

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;

    if (req.method() === "POST" && path === `/api/batches/${batchId}/costs`) {
      postedCost = req.postDataJSON() as typeof postedCost;
      confirmed = true;
      await route.fulfill({
        status: 201,
        json: { eventId: "01940000-0000-7000-8000-000000000140" },
      });
      return;
    }

    if (path === `/api/lifecycles/batch/${batchId}`) {
      await route.fulfill({
        json: {
          summary: makeSummary(),
          focusedBatchId: batchId,
          seedStock: null,
          batches: [
            {
              batchId,
              traceabilityCode: "B000149",
              plantId,
              plantName: "Courgette 'Romanesco'",
              source: "SeedLot",
              startedAt: "2026-11-30T09:00:00Z",
              seedStockUsed: null,
              originCountry: "GB",
              sourceReference: null,
              sowBy: null,
              supplierId: null,
              supplierName: null,
              hasPurchaseLink: false,
              growingNow: 25,
              lostTotal: 0,
              soldTotal: 0,
            },
          ],
          containers: [
            {
              containerId,
              labelCode: "C000094",
              kind: "Tray",
              batchId,
              traceabilityCode: "B000149",
              quantity: 25,
              notCounted: false,
              stage: "Sown",
              locationId: null,
              locationName: null,
              potSizeId: null,
              potSizeName: null,
            },
          ],
          timeline: makeTimeline(),
        },
      });
      return;
    }

    const routes: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/attention": { total: 0, groups: [] },
      "/api/alerts": [],
      "/api/features": ["Purchases", "Costs", "Passports"],
      "/api/plants": [
        {
          id: plantId,
          commonName: "Courgette",
          variety: "Romanesco",
          botanicalName: "Cucurbita pepo",
          archived: false,
          hasPhoto: false,
        },
      ],
      "/api/locations": [],
      "/api/purchases": [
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
      "/api/lifecycles": [makeSummary()],
    };
    const body = routes[path];
    await route.fulfill({ json: body !== undefined ? body : [] });
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Production" })
    .click();

  await expect(
    page.getByText("We don't know where it came from"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open batch" }).click();

  await page
    .getByRole("button", { name: "Say where it came from", exact: true })
    .first()
    .click();
  const source = page.getByRole("button", { name: /Supplier invoice line/ });
  await source.click();
  await expectSelectedHoverContrast(source);
  await page.getByRole("button", { name: "Continue" }).click();
  const line = page.getByRole("button", { name: /50 seeds/ });
  await line.click();
  await expectSelectedHoverContrast(line);
  await page.getByRole("button", { name: "Cancel" }).click();

  await page.getByRole("button", { name: "Own or leftover seed" }).click();
  await expect(
    page.getByText(
      "Confirm that this seed was own or leftover seed with no supplier invoice",
    ),
  ).toBeVisible();
  await expectAccessible(page, "Own or leftover seed confirmation (phone)");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);

  await page
    .getByRole("button", { name: "Saved or leftover seed (£0)" })
    .click();
  // The cost is sent after the press, so wait for it rather than reading it straight away.
  await expect.poll(() => postedCost?.kind).toBe("Material");
  expect(postedCost?.answer).toBe("Free");
  await expect(
    page.getByRole("status").filter({
      hasText: "Confirmed as own or leftover seed with no supplier invoice.",
    }),
  ).toBeVisible();
  await expect(page.getByText("No supplier invoice linked yet")).toHaveCount(0);
  await expect(page.getByText("Details complete for a passport")).toBeVisible();
  await expect(page.getByText("Confirmed own or leftover seed")).toBeVisible();
  const originStop = page.locator(".lifecycle-milestone-rail li").first();
  await expect(originStop).toHaveClass(/done/);
  await expect(originStop).toContainText("Great Britain");

  await expectAccessible(page, "Confirmed own seed timeline (phone)");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("Uncertain germinated seed lot shows Check packet before sowing and resolves inline on iPhone", async ({
  page,
}) => {
  const stockId = "01940000-0000-7000-8000-000000000501";
  const plantId = "01940000-0000-7000-8000-000000000502";
  const batchId = "01940000-0000-7000-8000-000000000503";
  const containerId = "01940000-0000-7000-8000-000000000504";
  let confirmed = false;
  const confirmCalls: Array<Record<string, unknown>> = [];

  const makeSummary = () => ({
    kind: "seed-stock",
    id: stockId,
    title: "Cornflower",
    variety: "Blackball",
    botanicalName: "Centaurea cyanus",
    plantId,
    hasPhoto: false,
    stage: "Germinated",
    source: "SeedLot",
    supplierId: null,
    supplierName: "Chiltern Seeds",
    purchaseId: null,
    purchaseReference: null,
    purchasedOn: "2026-10-01",
    sourceReference: "LOT-CB",
    originCountry: "GB",
    sowBy: "2028-12-31",
    hasPurchaseLink: true,
    hasProvenanceGap: false,
    provenanceGapReason: null,
    passportReady: false,
    provenanceComplete: true,
    isFinished: false,
    seedInitialAmount: 1,
    seedRemainingAmount: confirmed ? 0 : 1,
    seedUnit: "Packets",
    seedsPerPacket: null,
    batchCount: 1,
    containerCount: 1,
    growingNow: 0,
    germinatedTotal: 0,
    lostTotal: 0,
    soldTotal: 0,
    notCounted: true,
    totalCost: null,
    unitCost: null,
    traceabilityCodes: ["B000210"],
    containerLabels: ["C000210"],
    startedAt: "2026-10-01T00:00:00Z",
    latestActivityAt: "2026-11-29T09:00:00Z",
    seedRemainingUncertain: !confirmed,
    needsSeedPassport: false,
  });

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;

    if (
      req.method() === "POST" &&
      path === `/api/seed-stock/${stockId}/confirm-balance`
    ) {
      confirmCalls.push(req.postDataJSON() as Record<string, unknown>);
      confirmed = true;
      await route.fulfill({
        json: {
          seedStockId: stockId,
          remainingAmount: 0,
          status: "UsedUp",
          remainingUncertain: false,
        },
      });
      return;
    }

    if (path === `/api/lifecycles/seed-stock/${stockId}`) {
      await route.fulfill({
        json: {
          summary: makeSummary(),
          focusedBatchId: null,
          seedStock: {
            id: stockId,
            plantId,
            plantName: "Cornflower 'Blackball'",
            botanicalName: "Centaurea cyanus",
            description: "Cornflower Blackball packet",
            supplierId: null,
            supplierName: "Chiltern Seeds",
            locationId: null,
            locationName: "Seed Fridge",
            unit: "Packets",
            initialAmount: 1,
            remainingAmount: confirmed ? 0 : 1,
            usedAmount: confirmed ? 1 : 0,
            remainingUncertain: !confirmed,
            status: confirmed ? "UsedUp" : "PartlySown",
            batchCount: 1,
            seedsPerPacket: null,
            packetSays: null,
            sourceReference: "LOT-CB",
            sowBy: "2028-12-31",
            originCountry: "GB",
            supplierDocumentRef: null,
            notes: null,
            purchaseLineId: null,
            purchaseId: null,
            netCost: null,
            vat: null,
            costAnswer: null,
            acquiredOn: "2026-10-01",
            financialVoided: false,
            passportRequirement: "NotRequired",
            hasValidPassport: false,
            createdAt: "2026-12-06T12:00:00Z",
          },
          batches: [
            {
              batchId,
              traceabilityCode: "B000210",
              plantId,
              plantName: "Cornflower 'Blackball'",
              source: "SeedLot",
              startedAt: "2026-10-23T09:00:00Z",
              seedStockUsed: confirmed ? 1 : null,
              originCountry: "GB",
              sourceReference: "LOT-CB",
              sowBy: "2028-12-31",
              supplierId: null,
              supplierName: "Chiltern Seeds",
              hasPurchaseLink: true,
              growingNow: 0,
              lostTotal: 0,
              soldTotal: 0,
            },
          ],
          containers: [
            {
              containerId,
              labelCode: "C000210",
              kind: "Tray",
              batchId,
              traceabilityCode: "B000210",
              quantity: 0,
              notCounted: true,
              stage: "Germinated",
              locationId: null,
              locationName: null,
              potSizeId: null,
              potSizeName: null,
            },
          ],
          timeline: [
            {
              id: `seed-stock-${stockId}`,
              kind: "SeedStock",
              segment: "Office",
              occurredAt: "2026-10-01T00:00:00Z",
              stageLabel: "Seed store",
              headline: "Logged 1 packet into seed stock",
              delta: confirmed ? "Finished" : "Check packet",
              detail: "Cornflower Blackball packet",
              actor: null,
              batchId: null,
              traceabilityCode: null,
              batchIds: [],
              containerId: null,
              containerLabel: null,
              eventId: null,
              eventType: null,
              quantity: null,
              costAmount: null,
              editKind: "edit-seed-stock",
              actionNeeded: confirmed ? null : "UncertainBalance",
              branches: [],
            },
            {
              id: "event-sown",
              kind: "WorkEvent",
              segment: "Growing",
              occurredAt: "2026-10-23T09:00:00Z",
              stageLabel: "Sown",
              headline: "Sown into C000210",
              delta: "Part packet",
              detail: "Batch B000210 · Container C000210",
              actor: "Sam",
              batchId,
              traceabilityCode: "B000210",
              batchIds: [batchId],
              containerId,
              containerLabel: "C000210",
              eventId: "01940000-0000-7000-8000-000000000510",
              eventType: "Sown",
              quantity: 0,
              costAmount: null,
              editKind: "edit-batch",
              actionNeeded: null,
              branches: [],
            },
          ],
        },
      });
      return;
    }

    const routes: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/attention": { total: 0, groups: [] },
      "/api/alerts": [],
      "/api/features": ["Purchases", "Costs", "Passports"],
      "/api/plants": [
        {
          id: plantId,
          commonName: "Cornflower",
          variety: "Blackball",
          botanicalName: "Centaurea cyanus",
          archived: false,
          hasPhoto: false,
        },
      ],
      "/api/locations": [],
      "/api/suppliers": [],
      "/api/lifecycles": [makeSummary()],
    };
    const body = routes[path];
    await route.fulfill({ json: body !== undefined ? body : [] });
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Production" })
    .click();

  await expect(page.getByText("Cornflower 'Blackball'")).toBeVisible();
  await expect(page.getByText("Check packet", { exact: true })).toBeVisible();
  await expect(page.getByText("1 packet left")).toHaveCount(0);
  await expect(page.getByText("1/1")).toHaveCount(0);
  await page.getByRole("button", { name: "Open batch" }).click();

  await expect(page.getByText("Packet balance needs checking")).toBeVisible();
  const timelineTitles = await page
    .locator(".lifecycle-event-title strong")
    .allTextContents();
  expect(timelineTitles[0]).toContain("Logged 1 packet into seed stock");
  expect(timelineTitles[1]).toContain("Sown into C000210");

  await expectAccessible(page, "Uncertain lifecycle timeline (phone)");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);

  await page.getByRole("button", { name: "Empty, mark finished" }).click();
  expect(confirmCalls).toMatchObject([{ remainingAmount: 0 }]);
  await expect(page.getByText("Seed packet finished")).toBeVisible();
});

test("set-aside seed stock lifecycle hides link invoice, seed cost and match plant prompts", async ({
  page,
}) => {
  const stockId = "01940000-0000-7000-8000-000000000601";
  const summary = {
    kind: "seed-stock",
    id: stockId,
    title: "Removed Tomato",
    variety: null,
    botanicalName: null,
    plantId: null,
    hasPhoto: false,
    stage: "Finished",
    source: "SeedLot",
    supplierId: "01940000-0000-7000-8000-000000000602",
    supplierName: "Meadowbank Seeds",
    purchaseId: null,
    purchaseReference: null,
    purchasedOn: null,
    sourceReference: null,
    originCountry: "GB",
    sowBy: null,
    hasPurchaseLink: false,
    hasProvenanceGap: false,
    provenanceGapReason: null,
    passportReady: false,
    provenanceComplete: true,
    isFinished: true,
    seedInitialAmount: 1,
    seedRemainingAmount: 0,
    seedUnit: "Packets",
    seedsPerPacket: null,
    batchCount: 0,
    containerCount: 0,
    growingNow: 0,
    germinatedTotal: 0,
    lostTotal: 0,
    soldTotal: 0,
    notCounted: false,
    totalCost: null,
    unitCost: null,
    traceabilityCodes: [],
    containerLabels: [],
    startedAt: "2026-12-01T09:00:00Z",
    latestActivityAt: "2026-12-01T09:00:00Z",
    seedRemainingUncertain: false,
    needsSeedPassport: false,
    seedStatus: "Discarded",
    purpose: "ForSale",
    ownSavedSeed: false,
    parentBatchId: null,
    parentBatchCode: null,
    places: [],
    onPlantHealthHold: false,
  };

  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === `/api/lifecycles/seed-stock/${stockId}`) {
      return route.fulfill({
        json: {
          summary,
          seedStock: {
            id: stockId,
            plantId: null,
            plantName: null,
            botanicalName: null,
            supplierId: "01940000-0000-7000-8000-000000000602",
            supplierName: "Meadowbank Seeds",
            locationId: null,
            locationName: null,
            locationPath: null,
            description: "Removed Tomato",
            unit: "Packets",
            initialAmount: 1,
            usedAmount: 0,
            remainingAmount: 0,
            remainingUncertain: false,
            seedsPerPacket: null,
            packetSays: null,
            sourceReference: null,
            sowBy: null,
            originCountry: "GB",
            supplierDocumentRef: null,
            notes: null,
            purchaseLineId: null,
            purchaseLineQuantity: null,
            purchaseId: null,
            status: "Discarded",
            costAnswer: null,
            netCost: null,
            vat: null,
            acquiredOn: null,
            batchCount: 0,
            passportRequirement: "NotRequired",
            hasValidPassport: false,
            createdAt: "2026-12-01T09:00:00Z",
            isClosed: true,
            balanceConfirmed: false,
            financialVoided: true,
            setAside: true,
            ownSavedSeed: false,
            parentBatchId: null,
            parentBatchCode: null,
            picture: null,
          },
          batches: [],
          containers: [],
          timeline: [
            {
              id: "gap-origin",
              kind: "ProvenanceGap",
              segment: "Office",
              occurredAt: "2026-12-01T09:00:00Z",
              stageLabel: "Provenance gap",
              headline: "No supplier invoice linked yet",
              delta: "Missing link",
              detail:
                "Link a supplier invoice or seed lot, or confirm this was own or leftover seed with no invoice.",
              actor: null,
              batchId: null,
              traceabilityCode: null,
              batchIds: [],
              containerId: null,
              containerLabel: null,
              eventId: null,
              eventType: null,
              quantity: null,
              costAmount: null,
              editKind: "link-seed-stock",
              actionNeeded: "MissingInvoice",
              branches: [],
            },
            {
              id: `seed-stock-${stockId}`,
              kind: "SeedStock",
              segment: "Office",
              occurredAt: "2026-12-01T09:00:00Z",
              stageLabel: "Seed store",
              headline: "Logged 1 packet into seed stock",
              delta: "Discarded",
              detail: "Removed Tomato",
              actor: null,
              batchId: null,
              traceabilityCode: null,
              batchIds: [],
              containerId: null,
              containerLabel: null,
              eventId: null,
              eventType: null,
              quantity: null,
              costAmount: null,
              editKind: "edit-seed-stock",
              actionNeeded: null,
              branches: [],
            },
          ],
        },
      });
    }
    const routes: Record<string, unknown> = {
      "/api/account/me": {
        id: "owner",
        name: "Test owner",
        isOwner: true,
        isTeam: false,
      },
      "/api/bench/people": null,
      "/api/backups/status": { known: true, healthy: true },
      "/api/attention": { total: 0, groups: [] },
      "/api/alerts": [],
      "/api/settings/features": ["Purchases", "Costs", "Passports"].map(
        (feature) => ({ feature, on: true }),
      ),
      "/api/lifecycles": [summary],
    };
    const body = routes[path];
    return route.fulfill({ json: body !== undefined ? body : [] });
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .locator(".bottom-nav")
    .getByRole("button", { name: "Production" })
    .click();
  const finishedFilters = page.getByRole("button", { name: /^Filters/ });
  await expect(finishedFilters).toBeVisible();
  await finishedFilters.click();
  await page.getByRole("button", { name: "Include finished" }).click();
  await page.getByRole("button", { name: "See history" }).click();

  await expect(page.getByText("Logged 1 packet into seed stock")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Link invoice", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", {
      name: "Say where it came from",
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Fix now", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", {
      name: "Add the supplier's invoice",
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Set seed cost", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Match plant", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator(".next-card")).toHaveCount(0);
});
