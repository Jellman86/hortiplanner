import { type Page } from "@playwright/test";
import { expectAccessible } from "./accessibility";
import { expect, test } from "./fixtures";

interface ResolveMockState {
  isOwner: boolean;
  items: Record<string, unknown>[];
  confirmBalanceCalls: Array<{ id: string; body: Record<string, unknown> }>;
  matchPlantCalls: Array<{ id: string; body: Record<string, unknown> }>;
  trayCountCalls: Array<{ id: string; body: Record<string, unknown> }>;
  batchCostCalls: Array<{ id: string; body: Record<string, unknown> }>;
  complianceCalls: Array<{ id: string; body: Record<string, unknown> }>;
  bulkXylellaCalls: Array<Record<string, unknown>>;
  enrichCalls: number;
}

const plantLavenderId = "0193a6f0-0000-7000-8000-000000000101";
const plantSweetPeaId = "0193a6f0-0000-7000-8000-000000000102";
const plantRudbeckiaId = "0193a6f0-0000-7000-8000-000000000103";
const plantPrimulaId = "0193a6f0-0000-7000-8000-000000000104";
const stockCosmosId = "0193a6f0-0000-7000-8000-000000000201";
const stockBasilId = "0193a6f0-0000-7000-8000-000000000202";
const stockUnmatchedId = "0193a6f0-0000-7000-8000-000000000203";
const containerTrayId = "0193a6f0-0000-7000-8000-000000000301";
const batchTrayId = "0193a6f0-0000-7000-8000-000000000401";
const batchCostId = "0193a6f0-0000-7000-8000-000000000402";

function buildInitialItems(isOwner: boolean): Record<string, unknown>[] {
  const shared: Record<string, unknown>[] = [
    {
      id: `SeedBalanceUncertain:${stockCosmosId}`,
      category: "SeedBalanceUncertain",
      seedStockId: stockCosmosId,
      description: "Cosmos 'Purity' 100 seeds",
      unit: "Packets",
      initialAmount: 1,
      remainingAmount: 1,
      usedAmount: 0,
      seedsPerPacket: 100,
      supplierId: null,
      supplierName: "Meadowbank Seeds",
      sourceReference: "MB-11",
      sowBy: "2027-12-31",
      originCountry: "GB",
      unmeasuredBatches: [
        {
          batchId: "0193a6f0-0000-7000-8000-000000000499",
          traceabilityCode: "B000010",
          sownAt: "2026-11-10T09:00:00Z",
        },
      ],
      containerId: null,
      containerLabel: null,
      locationName: "Seed Fridge",
      stage: null,
      stageSince: null,
      sownSummary: null,
      batchId: null,
      traceabilityCode: null,
      source: null,
      gapReason: null,
      startedAt: "2026-11-10T09:00:00Z",
      trays: [],
      canLinkSource: false,
      plantId: plantLavenderId,
      plantName: "Cosmos 'Purity'",
      botanicalName: "Cosmos bipinnatus",
      hasPhoto: false,
    },
    {
      id: `SeedBalanceUncertain:${stockBasilId}`,
      category: "SeedBalanceUncertain",
      seedStockId: stockBasilId,
      description: "Basil 'Genovese' 250 seeds",
      unit: "Packets",
      initialAmount: 1,
      remainingAmount: 1,
      usedAmount: 0,
      seedsPerPacket: 250,
      supplierId: null,
      supplierName: "Meadowbank Seeds",
      sourceReference: null,
      sowBy: null,
      originCountry: "GB",
      unmeasuredBatches: [
        {
          batchId: "0193a6f0-0000-7000-8000-000000000498",
          traceabilityCode: "B000011",
          sownAt: "2026-11-12T09:00:00Z",
        },
      ],
      containerId: null,
      containerLabel: null,
      locationName: null,
      stage: null,
      stageSince: null,
      sownSummary: null,
      batchId: null,
      traceabilityCode: null,
      source: null,
      gapReason: null,
      startedAt: "2026-11-12T09:00:00Z",
      trays: [],
      canLinkSource: false,
      plantId: null,
      plantName: "Basil 'Genovese'",
      botanicalName: "Ocimum basilicum",
      hasPhoto: false,
    },
    {
      id: `SeedPlantUnmatched:${stockUnmatchedId}`,
      category: "SeedPlantUnmatched",
      seedStockId: stockUnmatchedId,
      description: "Sweet Pea Matucana 50 seeds",
      unit: "Packets",
      initialAmount: 2,
      remainingAmount: 2,
      usedAmount: 0,
      seedsPerPacket: 50,
      supplierId: null,
      supplierName: "Meadowbank Seeds",
      sourceReference: "MB-77",
      sowBy: "2027-06-30",
      originCountry: "GB",
      unmeasuredBatches: [],
      containerId: null,
      containerLabel: null,
      locationName: "Seed Fridge",
      stage: null,
      stageSince: null,
      sownSummary: null,
      batchId: null,
      traceabilityCode: null,
      source: null,
      gapReason: null,
      startedAt: "2026-11-08T09:00:00Z",
      trays: [],
      canLinkSource: false,
      plantId: null,
      plantName: null,
      botanicalName: null,
      hasPhoto: false,
    },
    {
      id: `TrayUncounted:${containerTrayId}:${batchTrayId}`,
      category: "TrayUncounted",
      seedStockId: null,
      description: null,
      unit: null,
      initialAmount: null,
      remainingAmount: null,
      usedAmount: null,
      seedsPerPacket: null,
      supplierId: null,
      supplierName: null,
      sourceReference: null,
      sowBy: null,
      originCountry: null,
      unmeasuredBatches: [],
      containerId: containerTrayId,
      containerLabel: "C000105",
      locationName: "Greenhouse 1, Bench 2",
      stage: "Germinated",
      stageSince: "2026-10-20T09:00:00Z",
      sownSummary: "About 120 seeds",
      batchId: batchTrayId,
      traceabilityCode: "B000012",
      source: null,
      gapReason: null,
      startedAt: "2026-10-20T09:00:00Z",
      trays: [],
      canLinkSource: false,
      plantId: plantLavenderId,
      plantName: "Lavender 'Hidcote'",
      botanicalName: "Lavandula angustifolia",
      hasPhoto: false,
    },
  ];

  if (!isOwner) {
    return shared;
  }

  return [
    ...shared,
    {
      id: `BatchCostMissing:${batchCostId}`,
      category: "BatchCostMissing",
      seedStockId: null,
      description: null,
      unit: null,
      initialAmount: null,
      remainingAmount: null,
      usedAmount: null,
      seedsPerPacket: null,
      supplierId: null,
      supplierName: null,
      sourceReference: null,
      sowBy: null,
      originCountry: null,
      unmeasuredBatches: [],
      containerId: null,
      containerLabel: null,
      locationName: null,
      stage: null,
      stageSince: null,
      sownSummary: null,
      batchId: batchCostId,
      traceabilityCode: "B000042",
      source: "SeedLot",
      gapReason: null,
      startedAt: "2026-11-03T10:00:00Z",
      trays: ["C000101"],
      canLinkSource: false,
      plantId: plantLavenderId,
      plantName: "Lavender 'Hidcote'",
      botanicalName: "Lavandula angustifolia",
      hasPhoto: false,
    },
  ];
}

function buildQueueResponse(items: Record<string, unknown>[]) {
  const count = (category: string) =>
    items.filter((item) => item.category === category).length;
  return {
    totalCount: items.length,
    counts: {
      seedBalanceUncertain: count("SeedBalanceUncertain"),
      seedPlantUnmatched: count("SeedPlantUnmatched"),
      seedPassportMissing: count("SeedPassportMissing"),
      trayUncounted: count("TrayUncounted"),
      batchProvenanceGap: count("BatchProvenanceGap"),
      batchCostMissing: count("BatchCostMissing"),
      plantBotanicalMissing: count("PlantBotanicalMissing"),
      plantXylellaUnchecked: count("PlantXylellaUnchecked"),
    },
    items,
  };
}

async function mockServer(page: Page, state: ResolveMockState) {
  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();

    if (path === "/api/account/me") {
      return route.fulfill({
        json: {
          id: state.isOwner ? "owner-1" : "staff-1",
          name: state.isOwner ? "Sam Fielding" : "Alex Moss",
          isOwner: state.isOwner,
          isTeam: false,
        },
      });
    }
    if (path === "/api/bench/people") return route.fulfill({ json: null });
    if (path === "/api/backups/status") {
      return route.fulfill({ json: { known: true, healthy: true } });
    }
    if (path === "/api/settings/features") {
      return route.fulfill({
        json: ["Passports", "Invoices", "Purchases", "Jobs", "Costs"].map(
          (feature) => ({ feature, on: true }),
        ),
      });
    }
    if (path === "/api/alerts") {
      const seedIssues = state.items.filter(
        (item) =>
          item.category === "SeedBalanceUncertain" ||
          item.category === "SeedPlantUnmatched",
      ).length;
      const botanicalIssues = state.items.filter(
        (item) => item.category === "PlantBotanicalMissing",
      ).length;
      const xylellaIssues = state.items.filter(
        (item) => item.category === "PlantXylellaUnchecked",
      ).length;
      const alerts: Record<string, unknown>[] = [];
      if (seedIssues > 0) {
        alerts.push({
          kind: "SeedDetailsMissing",
          title: `${seedIssues} seed packets need details checked`,
          why: "Some seed packets need their remaining amounts checked or a plant matched. Open Missing details to update them in one go.",
          where: "resolve",
          count: seedIssues,
          level: "Tidy",
        });
      }
      if (botanicalIssues > 0) {
        alerts.push({
          kind: "BotanicalNamesMissing",
          title: `${botanicalIssues} growing plants need a full botanical name`,
          why: "Open Missing details to fill these in automatically.",
          where: "resolve",
          count: botanicalIssues,
          level: "Soon",
        });
      }
      if (xylellaIssues > 0) {
        alerts.push({
          kind: "XylellaChecksMissing",
          title: `${xylellaIssues} plants need a Xylella host check`,
          why: "Confirm whether each plant can carry Xylella fastidiosa.",
          where: "resolve",
          count: xylellaIssues,
          level: "Soon",
        });
      }
      return route.fulfill({ json: alerts });
    }
    if (path === "/api/resolve" && method === "GET") {
      return route.fulfill({ json: buildQueueResponse(state.items) });
    }
    if (path === "/api/plants" && method === "GET") {
      return route.fulfill({
        json: [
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
            id: plantSweetPeaId,
            commonName: "Sweet Pea",
            variety: "Matucana",
            botanicalName: "Lathyrus odoratus",
            archived: false,
            hasPhoto: false,
            prices: [],
          },
        ],
      });
    }
    if (path === "/api/species/search" && method === "GET") {
      return route.fulfill({
        json: {
          plants: [
            {
              id: plantSweetPeaId,
              commonName: "Sweet Pea",
              variety: "Matucana",
              botanicalName: "Lathyrus odoratus",
              hasPhoto: false,
            },
          ],
          species: [],
          onlineUnavailable: false,
        },
      });
    }
    const confirmMatch = path.match(
      /^\/api\/seed-stock\/([^/]+)\/confirm-balance$/,
    );
    if (confirmMatch && method === "POST") {
      const id = confirmMatch[1];
      const body = req.postDataJSON() as Record<string, unknown>;
      state.confirmBalanceCalls.push({ id, body });
      state.items = state.items.filter(
        (item) => item.id !== `SeedBalanceUncertain:${id}`,
      );
      return route.fulfill({
        status: 200,
        json: {
          seedStockId: id,
          remainingAmount: body.remainingAmount,
          status: body.remainingAmount === 0 ? "UsedUp" : "PartlySown",
          remainingUncertain: false,
        },
      });
    }
    const plantMatch = path.match(/^\/api\/seed-stock\/([^/]+)\/match-plant$/);
    if (plantMatch && method === "POST") {
      const id = plantMatch[1];
      const body = req.postDataJSON() as Record<string, unknown>;
      state.matchPlantCalls.push({ id, body });
      state.items = state.items.filter(
        (item) => item.id !== `SeedPlantUnmatched:${id}`,
      );
      return route.fulfill({ status: 204, body: "" });
    }
    const countMatch = path.match(/^\/api\/containers\/([^/]+)\/count$/);
    if (countMatch && method === "POST") {
      const id = countMatch[1];
      const body = req.postDataJSON() as Record<string, unknown>;
      state.trayCountCalls.push({ id, body });
      state.items = state.items.filter(
        (item) =>
          !(item.category === "TrayUncounted" && item.containerId === id),
      );
      return route.fulfill({
        status: 201,
        json: { eventId: body.eventId },
      });
    }
    const costMatch = path.match(/^\/api\/batches\/([^/]+)\/costs$/);
    if (costMatch && method === "POST") {
      const id = costMatch[1];
      const body = req.postDataJSON() as Record<string, unknown>;
      state.batchCostCalls.push({ id, body });
      state.items = state.items.filter(
        (item) =>
          !(item.category === "BatchCostMissing" && item.batchId === id),
      );
      return route.fulfill({
        status: 201,
        json: { eventId: body.eventId },
      });
    }
    if (path === "/api/plants/enrich-botanical" && method === "POST") {
      state.enrichCalls += 1;
      const target = state.items.filter(
        (item) =>
          item.category === "PlantBotanicalMissing" &&
          item.plantId === plantRudbeckiaId,
      );
      state.items = state.items.filter(
        (item) =>
          !(
            item.category === "PlantBotanicalMissing" &&
            item.plantId === plantRudbeckiaId
          ),
      );
      const remaining = state.items.filter(
        (item) => item.category === "PlantBotanicalMissing",
      ).length;
      return route.fulfill({
        status: 200,
        json: {
          updatedCount: target.length,
          remainingCount: remaining,
          updated: target.map((item) => ({
            plantId: item.plantId,
            plantName: item.plantName,
            previousBotanicalName: item.botanicalName,
            botanicalName: "Rudbeckia hirta",
            method: "description",
          })),
        },
      });
    }
    const complianceMatch = path.match(/^\/api\/plants\/([^/]+)\/compliance$/);
    if (complianceMatch && method === "PATCH") {
      const id = complianceMatch[1];
      const body = req.postDataJSON() as Record<string, unknown>;
      state.complianceCalls.push({ id, body });
      state.items = state.items.filter(
        (item) =>
          !(
            item.plantId === id &&
            ((body.setBotanicalName &&
              item.category === "PlantBotanicalMissing") ||
              (body.setXylellaHost &&
                item.category === "PlantXylellaUnchecked"))
          ),
      );
      return route.fulfill({ status: 204, body: "" });
    }
    if (path === "/api/plants/confirm-xylella" && method === "POST") {
      const body = req.postDataJSON() as {
        plantIds: string[];
        xylellaHost: boolean;
      };
      state.bulkXylellaCalls.push(body);
      const idSet = new Set(body.plantIds);
      const before = state.items.length;
      state.items = state.items.filter(
        (item) =>
          !(
            item.category === "PlantXylellaUnchecked" &&
            idSet.has(String(item.plantId))
          ),
      );
      return route.fulfill({
        status: 200,
        json: { updatedCount: before - state.items.length },
      });
    }

    return route.fulfill({ json: [] });
  });
}

for (const viewport of [
  { name: "desktop", width: 1280, height: 900 },
  { name: "phone", width: 390, height: 844 },
]) {
  test(`owner works through Missing details inline inside the Bell at ${viewport.name} width`, async ({
    page,
  }) => {
    const touch = await page.evaluate(
      () => matchMedia("(pointer: coarse)").matches,
    );
    test.skip(
      touch && viewport.width > 700,
      "Touch devices check phone width.",
    );
    if (!touch) {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
    }

    const state: ResolveMockState = {
      isOwner: true,
      items: buildInitialItems(true),
      confirmBalanceCalls: [],
      matchPlantCalls: [],
      trayCountCalls: [],
      batchCostCalls: [],
      complianceCalls: [],
      bulkXylellaCalls: [],
      enrichCalls: 0,
    };
    await mockServer(page, state);
    await page.goto("/");

    await page.getByRole("button", { name: /^Needs a look/ }).click();
    await expect(
      page.getByRole("heading", { name: "Needs a look" }),
    ).toBeVisible();
    await expect(
      page.getByText("3 seed packets need details checked"),
    ).toBeVisible();

    await page.getByRole("button", { name: "Check seed packets" }).click();
    await expect(
      page.getByRole("heading", { name: "Missing details" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "All (5)" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Packet balances (2)" }),
    ).toBeVisible();
    await expectAccessible(page, `Missing details (${viewport.name})`);

    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);

    // Filter to Packet balances and resolve both packets inline.
    await page.getByRole("button", { name: "Packet balances (2)" }).click();
    await expect(
      page.getByRole("heading", { name: "Cosmos 'Purity'" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Sweet Pea Matucana 50 seeds" }),
    ).toHaveCount(0);

    const cosmosCard = page.locator("li.resolve-card").filter({
      has: page.getByRole("heading", { name: "Cosmos 'Purity'" }),
    });
    await cosmosCard.getByRole("button", { name: "Half left (0.5)" }).click();
    await expect(page.getByRole("status")).toContainText("0.5 packets left");
    await expect(
      page.getByRole("heading", { name: "Basil 'Genovese'" }),
    ).toBeFocused();

    const basilCard = page.locator("li.resolve-card").filter({
      has: page.getByRole("heading", { name: "Basil 'Genovese'" }),
    });
    await basilCard
      .getByRole("button", { name: "Empty, mark finished" })
      .click();
    await expect(page.getByRole("status")).toContainText("marked empty");

    // Category reached 0 so filter resets to All; resolve remaining items.
    const unmatchedCard = page.locator("li.resolve-card").filter({
      has: page.getByRole("heading", { name: "Sweet Pea Matucana 50 seeds" }),
    });
    await unmatchedCard
      .getByRole("button", { name: /Sweet Pea 'Matucana'/ })
      .click();
    await unmatchedCard.getByRole("button", { name: "Save plant" }).click();
    await expect(page.getByRole("status")).toContainText("matched to a plant");

    const trayCard = page.locator("li.resolve-card").filter({
      has: page.getByRole("heading", {
        name: "Lavender 'Hidcote', tray C000105",
      }),
    });
    await trayCard.getByLabel("How many plants are there?").fill("42");
    await trayCard.getByRole("button", { name: "Save count" }).click();
    await expect(page.getByRole("status")).toContainText(
      "Saved 42 plants in tray C000105",
    );

    const costCard = page.locator("li.resolve-card").filter({
      has: page.getByRole("heading", {
        name: "Lavender 'Hidcote', batch B000042",
      }),
    });
    await costCard.getByLabel("What the seed cost, with VAT (£)").fill("2.99");
    await costCard.getByRole("button", { name: "Save cost" }).click();
    await expect(page.getByRole("status")).toContainText(
      "The cost of batch B000042 is saved.",
    );

    await expect(
      page.getByText(
        "Everything is filled in. There are no missing details just now.",
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Missing details" }),
    ).toBeFocused();

    expect(state.confirmBalanceCalls).toMatchObject([
      { id: stockCosmosId, body: { remainingAmount: 0.5 } },
      { id: stockBasilId, body: { remainingAmount: 0 } },
    ]);
    expect(state.matchPlantCalls).toMatchObject([
      { id: stockUnmatchedId, body: { plantId: plantSweetPeaId } },
    ]);
    expect(state.trayCountCalls).toMatchObject([
      { id: containerTrayId, body: { batchId: batchTrayId, counted: 42 } },
    ]);
    expect(state.batchCostCalls).toMatchObject([
      { id: batchCostId, body: { answer: "Amount", amount: 2.99 } },
    ]);
  });
}

test("staff see only bench categories in Missing details without cost or passport items", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const state: ResolveMockState = {
    isOwner: false,
    items: buildInitialItems(false),
    confirmBalanceCalls: [],
    matchPlantCalls: [],
    trayCountCalls: [],
    batchCostCalls: [],
    complianceCalls: [],
    bulkXylellaCalls: [],
    enrichCalls: 0,
  };
  await mockServer(page, state);
  await page.goto("/");

  await page.getByRole("button", { name: /^Needs a look/ }).click();
  await page
    .getByRole("group", { name: "Needs a look view" })
    .getByRole("button", { name: /Missing details/ })
    .click();

  await expect(
    page.getByRole("heading", { name: "Missing details" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "All (4)" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Batch costs/ })).toHaveCount(
    0,
  );
  await expect(page.getByRole("button", { name: /Passports/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Where from/ })).toHaveCount(0);
  await expect(page.getByLabel(/What the seed cost/)).toHaveCount(0);
  await expectAccessible(page, "Missing details staff view");

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("bulk confirms single-packet uncertain sowings as empty without overflowing on iPhone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const state: ResolveMockState = {
    isOwner: false,
    items: buildInitialItems(false),
    confirmBalanceCalls: [],
    matchPlantCalls: [],
    trayCountCalls: [],
    batchCostCalls: [],
    complianceCalls: [],
    bulkXylellaCalls: [],
    enrichCalls: 0,
  };
  await mockServer(page, state);
  await page.goto("/");

  await page.getByRole("button", { name: /^Needs a look/ }).click();
  await page
    .getByRole("group", { name: "Needs a look view" })
    .getByRole("button", { name: /Missing details/ })
    .click();

  await page
    .getByRole("button", { name: "Mark all single packets empty (2)" })
    .click();
  await page.getByRole("button", { name: "Confirm all 2 empty" }).click();

  await expect(page.getByRole("status")).toContainText(
    "Marked 2 single-packet lots as empty and finished.",
  );
  expect(state.confirmBalanceCalls).toMatchObject([
    { id: stockCosmosId, body: { remainingAmount: 0 } },
    { id: stockBasilId, body: { remainingAmount: 0 } },
  ]);
  await expect(
    page.getByRole("button", { name: /Packet balances/ }),
  ).toHaveCount(0);

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("owner auto-fills botanical names and bulk-confirms non-high-risk Xylella checks inside the Bell", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const state: ResolveMockState = {
    isOwner: true,
    items: [
      {
        id: `PlantBotanicalMissing:${plantRudbeckiaId}`,
        category: "PlantBotanicalMissing",
        plantId: plantRudbeckiaId,
        plantName: "Black-eyed Susan",
        botanicalName: "Rudbeckia",
        trays: ["C000023"],
        hasPhoto: false,
        suggestedBotanicalName: "Rudbeckia hirta",
      },
      {
        id: `PlantBotanicalMissing:${plantPrimulaId}`,
        category: "PlantBotanicalMissing",
        plantId: plantPrimulaId,
        plantName: "Primroses 'Candelabra'",
        botanicalName: "Primula",
        trays: ["C000027"],
        hasPhoto: false,
        suggestedBotanicalName: "Primula sp.",
      },
      {
        id: `PlantXylellaUnchecked:${plantLavenderId}`,
        category: "PlantXylellaUnchecked",
        plantId: plantLavenderId,
        plantName: "Lavender 'Hidcote'",
        botanicalName: "Lavandula angustifolia",
        trays: ["C000001"],
        hasPhoto: false,
        xylellaHighRisk: true,
      },
      {
        id: `PlantXylellaUnchecked:${plantRudbeckiaId}`,
        category: "PlantXylellaUnchecked",
        plantId: plantRudbeckiaId,
        plantName: "Black-eyed Susan",
        botanicalName: "Rudbeckia",
        trays: ["C000023"],
        hasPhoto: false,
        xylellaHighRisk: false,
      },
      {
        id: `PlantXylellaUnchecked:${plantPrimulaId}`,
        category: "PlantXylellaUnchecked",
        plantId: plantPrimulaId,
        plantName: "Primroses 'Candelabra'",
        botanicalName: "Primula sp.",
        trays: ["C000027"],
        hasPhoto: false,
        xylellaHighRisk: false,
      },
    ],
    confirmBalanceCalls: [],
    matchPlantCalls: [],
    trayCountCalls: [],
    batchCostCalls: [],
    complianceCalls: [],
    bulkXylellaCalls: [],
    enrichCalls: 0,
  };
  await mockServer(page, state);
  await page.goto("/");

  await page.getByRole("button", { name: /^Needs a look/ }).click();
  await page
    .locator(".alert-card", { hasText: "growing plants need" })
    .getByRole("button", { name: "Add botanical names" })
    .click();

  await expect(
    page.getByRole("button", { name: "Botanical names (2)" }),
  ).toHaveAttribute("aria-pressed", "true");
  const botanicalToggle = page.getByRole("button", { name: "Show full guide" });
  await expect(botanicalToggle).toHaveAttribute("aria-expanded", "false");
  await botanicalToggle.click();
  await expect(
    page.getByRole("button", { name: "Hide guide" }),
  ).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("link", {
      name: /GOV\.UK: Issuing plant passports to trade plants in Great Britain/,
    }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Auto-fill botanical names" }).click();
  await expect(page.getByRole("status")).toContainText("Updated 1 plant");
  expect(state.enrichCalls).toBe(1);

  await page.getByRole("button", { name: 'Use "Primula sp."' }).click();
  await expect(page.getByRole("status")).toContainText("Primula sp.");

  await page.getByRole("button", { name: "Xylella checks (3)" }).click();
  // Switching filters resets the guide card to collapsed until expanded.
  const xylellaToggle = page.getByRole("button", { name: "Show full guide" });
  await expect(xylellaToggle).toHaveAttribute("aria-expanded", "false");
  await xylellaToggle.click();
  await expect(page.locator(".guide-photos img")).toHaveCount(3);
  await expect(page.getByText(/0300 1000 313/)).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Wikipedia: Xylella fastidiosa" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: /GOV\.UK: Issuing plant passports to trade plants in Great Britain/,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hide guide" }).click();
  await expect(
    page.getByRole("button", { name: "Show full guide" }),
  ).toHaveAttribute("aria-expanded", "false");

  await expect(
    page.getByText(/GB high-risk Xylella fastidiosa host/),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Mark 2 non-high-risk plants as not hosts" })
    .click();
  await page
    .getByRole("button", { name: "Confirm all 2 not Xylella hosts" })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Confirmed 2 non-high-risk plants as not Xylella hosts.",
  );

  expect(state.bulkXylellaCalls).toEqual([
    {
      plantIds: [plantRudbeckiaId, plantPrimulaId],
      xylellaHost: false,
    },
  ]);

  await page.getByRole("button", { name: "Yes, Xylella host" }).click();
  await expect(
    page.getByText(
      "Everything is filled in. There are no missing details just now.",
    ),
  ).toBeVisible();

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
