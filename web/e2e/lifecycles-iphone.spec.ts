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
    stage: "Growing",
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

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;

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
            stage: "PottedOn",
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

  // Open the 4-step New plant lifecycle wizard and check accessibility + no overflow.
  await page.getByRole("button", { name: "New plant lifecycle" }).click();
  await expect(
    page.getByRole("heading", { name: "New plant lifecycle" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "New plant lifecycle steps" }),
  ).toBeVisible();
  await expectAccessible(page, "New plant lifecycle wizard (phone)");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Cancel" }).click();

  // Filter down to provenance gaps and then look up by invoice reference.
  await page.getByRole("button", { name: "Provenance gaps (1)" }).click();
  await expect(page.getByText("Courgette 'Romanesco'")).toBeVisible();
  await expect(page.getByText("Salvia splendens 'Piccolo'")).toHaveCount(0);

  await page.getByRole("button", { name: "Provenance gaps (1)" }).click();
  await page
    .getByLabel("Look up by plant, invoice reference, batch or tray ID")
    .fill("YS17389");
  await expect(page.getByText("Salvia splendens 'Piccolo'")).toBeVisible();
  await expect(page.getByText("Courgette 'Romanesco'")).toHaveCount(0);

  await expectAccessible(page, "Lifecycles overview (phone)");

  // Open the timeline and edit seed stock inline.
  await page.getByRole("button", { name: "Open timeline" }).click();
  await expect(
    page.getByRole("list", { name: "Crop lifecycle timeline" }),
  ).toBeVisible();
  await expect(page.getByText("Bought from Yorkshire Seeds")).toBeVisible();
  await expect(
    page.getByText("Logged 2 packets into seed stock"),
  ).toBeVisible();

  await expect(
    page.locator(".lifecycle-milestone-rail li[aria-current='step']"),
  ).toContainText("Growing");

  await page.getByRole("button", { name: "Edit seed stock" }).click();
  await expect(page.getByLabel("Lot reference")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByLabel("Lot reference").fill("YS-999");
  await page.getByRole("button", { name: "Save seed details" }).click();
  await expect(
    page.getByText("Stored in Seed Fridge · Lot YS-999"),
  ).toBeVisible();

  await expectAccessible(page, "Lifecycle timeline (phone)");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expectAccessible(page, "Lifecycle timeline (desktop)");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
